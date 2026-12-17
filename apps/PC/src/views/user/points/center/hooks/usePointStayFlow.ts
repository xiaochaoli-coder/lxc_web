import { api_pointTaskStayEnd, api_pointTaskStayStart } from '@valulu/api/point'
import { MessagePlugin } from 'tdesign-vue-next'
import { usePointTaskStore } from '@/stores/pointTask'
import { $t } from '@/utils'

export type PointStayFlowResult = 'completed' | 'aborted' | 'startFailed'

/**
 * 必须在 `showStayTaskCompleteHint` 后立刻传入捕获的积分值。
 * 侧栏完成动效会在约 1s 后 `dismissStayTaskCompleteHint` 清空 `stayCompleteRewardPoints`，
 * 若 Toast 在 `stay/end` 网络返回后再读 store，会得到 null 而显示「获得 0 积分」。
 */
function showStayTaskCompletedToast(rewardPoints: number | null) {
  const raw = rewardPoints
  const n = raw != null && Number.isFinite(raw) ? Math.max(0, Math.floor(Number(raw))) : 0
  MessagePlugin.success($t('points.stayTaskCompleteToast', { n })).then()
}

/** 进度写入间隔：略加密 + 侧栏 clip-path 过渡，观感更顺滑 */
const PROGRESS_TICK_MS = 90

/**
 * 停留类积分：`stay/start` → 仅前台「可见」累计（见 `waitForVisibleElapse`）→ 始终 `stay/end` 收尾。
 * 达标后 end 会发奖；在计时未满足前离开落地页时也应调用 `stay/end`，由后端校验（如 `POINT_STAY_TIME_NOT_ENOUGH`）并结束会话，避免只 start 不 end。
 * 成功 end 后 `bumpTaskListReload` 拉新任务列表。
 * 侧栏图标绿层比例与 `remaining` / `deadline` 同源，在 `document.hidden` 时冻结，不在后台虚增。
 */
function waitForVisibleElapse(
  totalMs: number,
  isAborted: () => boolean
): Promise<'done' | 'aborted'> {
  return new Promise(resolve => {
    const pointTaskStore = usePointTaskStore()
    let remaining = totalMs
    let timeoutId: ReturnType<typeof setTimeout> | null = null
    let deadline: number | null = null
    let progressIntervalId: ReturnType<typeof setInterval> | null = null

    function clearProgressTick() {
      if (progressIntervalId) {
        clearInterval(progressIntervalId)
        progressIntervalId = null
      }
    }

    function getRemainingMsForProgress(): number {
      if (document.visibilityState === 'hidden')
        return remaining
      if (deadline != null)
        return Math.max(0, deadline - Date.now())
      return remaining
    }

    function applyProgress() {
      if (totalMs <= 0) return
      if (isAborted()) return
      const rem = getRemainingMsForProgress()
      pointTaskStore.setStayProgressRatio(1 - rem / totalMs)
    }

    function startProgressTick() {
      clearProgressTick()
      applyProgress()
      progressIntervalId = setInterval(applyProgress, PROGRESS_TICK_MS)
    }

    function clearTimer() {
      if (timeoutId) {
        clearTimeout(timeoutId)
        timeoutId = null
      }
      deadline = null
    }

    function finishDone() {
      document.removeEventListener('visibilitychange', onVisibilityChange)
      clearProgressTick()
      clearTimer()
      if (totalMs > 0)
        pointTaskStore.setStayProgressRatio(1)
      resolve('done')
    }

    function finishAborted() {
      document.removeEventListener('visibilitychange', onVisibilityChange)
      clearProgressTick()
      clearTimer()
      resolve('aborted')
    }

    function scheduleIfVisible() {
      if (isAborted()) {
        finishAborted()
        return
      }
      if (document.visibilityState !== 'visible' || remaining <= 0) return
      clearTimer()
      const nextDeadline = Date.now() + remaining
      deadline = nextDeadline
      timeoutId = setTimeout(() => {
        if (isAborted()) {
          finishAborted()
          return
        }
        remaining = 0
        finishDone()
      }, remaining)
    }

    function onVisibilityChange() {
      if (isAborted()) {
        finishAborted()
        return
      }
      if (document.visibilityState === 'hidden') {
        if (deadline) remaining = Math.max(0, deadline - Date.now())
        clearTimer()
        applyProgress()
        return
      }
      if (remaining <= 0) {
        finishDone()
        return
      }
      scheduleIfVisible()
      applyProgress()
    }

    document.addEventListener('visibilitychange', onVisibilityChange)
    startProgressTick()
    if (document.visibilityState === 'visible') {
      scheduleIfVisible()
    }
  })
}

/**
 * 成功调用 `stay/start` 后 `clear` session pending；无论前台计时是否跑满、用户是否已离开落地页，均尽量调用 `stay/end` 闭合会话。
 */
export async function runPointStayFlow(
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

  async function endStayAndMaybeBump(options?: { skipClearProgress?: boolean }): Promise<boolean> {
    const skipClearProgress = options?.skipClearProgress === true
    let succeeded = false
    try {
      await api_pointTaskStayEnd({ taskKey, stayToken })
      succeeded = true
      pointTaskStore.bumpTaskListReload()
    } catch (err) {
      console.error(err)
    } finally {
      if (!skipClearProgress)
        pointTaskStore.clearStayProgressRatio()
    }
    return succeeded
  }

  if (isAborted()) {
    pointTaskStore.clearStayProgressRatio()
    await endStayAndMaybeBump()
    return 'aborted'
  }

  if (totalMs <= 0) {
    if (isAborted()) {
      pointTaskStore.clearStayProgressRatio()
      await endStayAndMaybeBump()
      return 'aborted'
    }
    pointTaskStore.setStayProgressRatio(1)
    pointTaskStore.showStayTaskCompleteHint(taskKey)
    const rewardForToast = pointTaskStore.stayCompleteRewardPoints
    const endOk = await endStayAndMaybeBump({ skipClearProgress: true })
    if (endOk)
      showStayTaskCompletedToast(rewardForToast)
    return 'completed'
  }

  pointTaskStore.setStayProgressRatio(0)

  const waitResult = await waitForVisibleElapse(totalMs, isAborted)
  const leftEarly = waitResult === 'aborted' || isAborted()
  let rewardForToast: number | null = null
  if (!leftEarly) {
    pointTaskStore.showStayTaskCompleteHint(taskKey)
    rewardForToast = pointTaskStore.stayCompleteRewardPoints
  }
  const endOk = await endStayAndMaybeBump({ skipClearProgress: !leftEarly })
  if (endOk && !leftEarly)
    showStayTaskCompletedToast(rewardForToast)
  return leftEarly ? 'aborted' : 'completed'
}
