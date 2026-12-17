import { api_pointTaskStayEnd, api_pointTaskStayStart } from '@valulu/api/point'
import { useWotToast } from '@/hooks/useWotMessage'
import { usePointTaskStore } from '@/stores/pointTask'
import { $t } from '@/utils'

export type PointStayFlowResult = 'completed' | 'aborted' | 'startFailed'

let inFlightTaskKey: string | null = null
let inFlightPromise: Promise<PointStayFlowResult> | null = null

let lastToastTaskKey = ''
let lastToastAt = 0

function showStayTaskCompletedToast(rewardPoints: number | null, taskKey: string) {
  const now = Date.now()
  if (lastToastTaskKey === taskKey && now - lastToastAt < 5000) return
  lastToastTaskKey = taskKey
  lastToastAt = now

  const raw = rewardPoints
  const points = raw != null && Number.isFinite(raw) ? Math.max(0, Math.floor(Number(raw))) : 0
  const toast = useWotToast()
  if (!toast) return
  toast.success({
    msg: $t('points.stayTaskCompleteToast', { n: points }),
    direction: 'vertical'
  })
}

function resolveStayRewardPoints(taskKey: string): number {
  const pointTaskStore = usePointTaskStore()
  const task = pointTaskStore.taskListSnapshot.find(item => item.taskKey === taskKey)
  const raw = task?.rewardPoints
  const num = Number(raw)
  if (!Number.isFinite(num) || num < 0) return 0
  return Math.floor(num)
}

function waitForVisibleElapse(
  totalMs: number,
  isAborted: () => boolean
): Promise<'done' | 'aborted'> {
  return new Promise(resolve => {
    let remaining = totalMs
    let timeoutId: ReturnType<typeof setTimeout> | null = null
    let deadline: number | null = null
    let appVisible = true
    let settled = false
    let pollId: ReturnType<typeof setInterval> | null = null

    function cleanup() {
      uni.offAppHide(onAppHide)
      uni.offAppShow(onAppShow)
      // #ifdef H5
      document.removeEventListener('visibilitychange', onVisibilityChange)
      // #endif
      if (timeoutId) {
        clearTimeout(timeoutId)
        timeoutId = null
      }
      clearInterval(pollId ?? undefined)
      pollId = null
    }

    function finish(result: 'done' | 'aborted') {
      if (settled) return
      settled = true
      cleanup()
      resolve(result)
    }

    function pollAbort() {
      if (isAborted())
        finish('aborted')
    }

    pollId = setInterval(pollAbort, 250)

    function clearTimer() {
      if (timeoutId) {
        clearTimeout(timeoutId)
        timeoutId = null
      }
      deadline = null
    }

    function scheduleIfVisible() {
      if (isAborted()) {
        finish('aborted')
        return
      }
      if (!appVisible || remaining <= 0) return
      clearTimer()
      deadline = Date.now() + remaining
      timeoutId = setTimeout(() => {
        if (isAborted()) {
          finish('aborted')
          return
        }
        remaining = 0
        finish('done')
      }, remaining)
    }

    function onAppHide() {
      appVisible = false
      if (deadline) remaining = Math.max(0, deadline - Date.now())
      clearTimer()
    }

    function onAppShow() {
      appVisible = true
      if (isAborted()) {
        finish('aborted')
        return
      }
      if (remaining <= 0) {
        finish('done')
        return
      }
      scheduleIfVisible()
    }

    // #ifdef H5
    function onVisibilityChange() {
      if (document.visibilityState === 'hidden') {
        onAppHide()
        return
      }
      onAppShow()
    }
    document.addEventListener('visibilitychange', onVisibilityChange)
    // #endif

    uni.onAppHide(onAppHide)
    uni.onAppShow(onAppShow)
    scheduleIfVisible()
  })
}

async function runPointStayFlowImpl(
  taskKey: string,
  isAborted: () => boolean
): Promise<PointStayFlowResult> {
  if (isAborted()) return 'aborted'

  const pointTaskStore = usePointTaskStore()
  let stayToken: string
  let totalMs: number

  try {
    const data = await api_pointTaskStayStart({ taskKey })
    stayToken = data.stayToken
    const sec = Math.max(0, Number(data.staySeconds) || 0)
    totalMs = sec * 1000
  } catch (err) {
    console.error(err)
    return 'startFailed'
  }

  pointTaskStore.clearPendingStay()

  async function completeStay(): Promise<boolean> {
    try {
      await api_pointTaskStayEnd({ taskKey, stayToken })
      pointTaskStore.bumpTaskListReload()
      return true
    } catch (err) {
      console.error(err)
      return false
    }
  }

  if (isAborted()) return 'aborted'

  if (totalMs <= 0) {
    if (isAborted()) return 'aborted'
    const rewardForToast = resolveStayRewardPoints(taskKey)
    const endOk = await completeStay()
    if (isAborted() || !endOk) return isAborted() ? 'aborted' : 'completed'
    showStayTaskCompletedToast(rewardForToast, taskKey)
    return 'completed'
  }

  const waitResult = await waitForVisibleElapse(totalMs, isAborted)
  if (waitResult === 'aborted' || isAborted()) return 'aborted'

  const rewardForToast = resolveStayRewardPoints(taskKey)
  if (isAborted()) return 'aborted'
  const endOk = await completeStay()
  if (isAborted() || !endOk) return isAborted() ? 'aborted' : 'completed'
  showStayTaskCompletedToast(rewardForToast, taskKey)
  return 'completed'
}

/** 同一 taskKey 并发调用合并为单次流程，避免多 Root 重复 stay/start 与重复 toast */
export function runPointStayFlow(
  taskKey: string,
  isAborted: () => boolean
): Promise<PointStayFlowResult> {
  if (inFlightPromise && inFlightTaskKey === taskKey)
    return inFlightPromise

  inFlightTaskKey = taskKey
  inFlightPromise = runPointStayFlowImpl(taskKey, isAborted).finally(() => {
    if (inFlightTaskKey === taskKey) {
      inFlightTaskKey = null
      inFlightPromise = null
    }
  })
  return inFlightPromise
}
