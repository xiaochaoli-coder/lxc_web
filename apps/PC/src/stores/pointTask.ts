import type { PointTaskItem } from '../views/user/points/center/pointTaskTypes'
import { defineStore } from 'pinia'
import { store } from '@/plugins/pinia'
import { shouldSetPointStayPendingForTask } from '../views/user/points/center/pointStayEligibility'

const STORAGE_KEY = 'valulu_point_stay_pending'

/** 单次 pending 在 sessionStorage 中的最大存活时间（防陈旧误触发） */
const MAX_AGE_MS = 60 * 60 * 1000

/**
 * 积分任务与「任务中心 → 落地页」停留计时的全局状态（Pinia + sessionStorage 持久化 pending）。
 *
 * **任务是否可完成/已完成的展示** 以后端 `GET /vs-point/task/list` 为准；`taskListSnapshot` 供落地页在未从任务中心点入时仍可根据列表推断「当前路由对应哪条停留任务」并自动 `stay/start`。
 * `bumpTaskListReload` / `bumpAfterPointSignSuccess` 会清空 snapshot，促使下次推断时重新拉列表。
 */
export interface PointStayPendingPayload {
  taskKey: string
  createdAt: number
}

export const usePointTaskStore = defineStore('pointTask', () => {
  /** 自增，任务列表等组件可 watch 以在停留完成后重新请求 `api_pointTaskList` */
  const taskListReloadTick = ref(0)

  /** 自增：由 `SIGN_DAILY` 策略在签到 API 成功后触发，任务中心页可 watch 以刷新 Header / 日历 / 列表 */
  const afterPointSignSuccessTick = ref(0)

  /**
   * 最近一次 `GET /vs-point/task/list` 结果（由积分任务列表写入）。空数组表示未拉取或已 bump 失效，落地页 Runner 会自行请求。
   */
  const taskListSnapshot = ref<PointTaskItem[]>([])

  function setTaskListSnapshot(tasks: PointTaskItem[]) {
    taskListSnapshot.value = tasks
  }

  function invalidateTaskListSnapshot() {
    taskListSnapshot.value = []
  }

  function bumpTaskListReload() {
    taskListReloadTick.value++
    invalidateTaskListSnapshot()
  }

  function bumpAfterPointSignSuccess() {
    afterPointSignSuccessTick.value++
    invalidateTaskListSnapshot()
  }

  function peekPendingStay(): PointStayPendingPayload | null {
    if (typeof sessionStorage === 'undefined') return null
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    try {
      const parsed = JSON.parse(raw) as PointStayPendingPayload
      if (typeof parsed?.taskKey !== 'string' || typeof parsed?.createdAt !== 'number') {
        clearPendingStay()
        return null
      }
      if (Date.now() - parsed.createdAt > MAX_AGE_MS) {
        clearPendingStay()
        return null
      }
      return parsed
    } catch {
      clearPendingStay()
      return null
    }
  }

  function setPendingStay(taskKey: string) {
    const data: PointStayPendingPayload = { taskKey, createdAt: Date.now() }
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  }

  function clearPendingStay() {
    sessionStorage.removeItem(STORAGE_KEY)
  }

  /**
   * 在 `router.push` 到落地页**之前**调用：停留类且可做任务则写入 pending，否则清空，避免与「仅复制」等操作交叉污染。
   */
  function preparePendingBeforeTaskNavigation(task: PointTaskItem) {
    if (shouldSetPointStayPendingForTask(task) && task.taskKey) {
      setPendingStay(task.taskKey)
    } else {
      clearPendingStay()
    }
  }

  /** 停留计时时侧栏图标绿层比例 0~1；无计时中为 `null` */
  const stayProgressRatio = ref<number | null>(null)

  /** 停留类任务完成 end 后触发侧栏完成动效；可被 `dismissStayTaskCompleteHint` 提前关闭 */
  const stayTaskCompleteHint = ref(false)
  /** 与 `stayTaskCompleteHint` 同步：本次停留任务奖励积分（来自完成前 `taskListSnapshot`） */
  const stayCompleteRewardPoints = ref<number | null>(null)
  let stayHintClearTimer: ReturnType<typeof setTimeout> | undefined

  const STAY_COMPLETE_HINT_FALLBACK_MS = 3200

  function resolveStayRewardPoints(taskKey: string): number {
    const task = taskListSnapshot.value.find(t => t.taskKey === taskKey)
    const raw = task?.rewardPoints
    const n = Number(raw)
    if (!Number.isFinite(n) || n < 0) return 0
    return Math.floor(n)
  }

  function clearStayCompleteHintUi() {
    stayTaskCompleteHint.value = false
    stayCompleteRewardPoints.value = null
  }

  function setStayProgressRatio(ratio: number) {
    const n = Math.min(1, Math.max(0, Number(ratio) || 0))
    stayProgressRatio.value = n
  }

  function clearStayProgressRatio() {
    stayProgressRatio.value = null
  }

  function showStayTaskCompleteHint(taskKey?: string) {
    if (stayHintClearTimer) {
      clearTimeout(stayHintClearTimer)
      stayHintClearTimer = undefined
    }
    stayCompleteRewardPoints.value = taskKey ? resolveStayRewardPoints(taskKey) : null
    stayTaskCompleteHint.value = true
    stayHintClearTimer = setTimeout(() => {
      clearStayCompleteHintUi()
      stayHintClearTimer = undefined
    }, STAY_COMPLETE_HINT_FALLBACK_MS)
  }

  function dismissStayTaskCompleteHint() {
    if (stayHintClearTimer) {
      clearTimeout(stayHintClearTimer)
      stayHintClearTimer = undefined
    }
    clearStayCompleteHintUi()
  }

  return {
    taskListReloadTick,
    afterPointSignSuccessTick,
    taskListSnapshot,
    setTaskListSnapshot,
    bumpTaskListReload,
    bumpAfterPointSignSuccess,
    peekPendingStay,
    setPendingStay,
    clearPendingStay,
    preparePendingBeforeTaskNavigation,
    stayProgressRatio,
    stayTaskCompleteHint,
    stayCompleteRewardPoints,
    setStayProgressRatio,
    clearStayProgressRatio,
    showStayTaskCompleteHint,
    dismissStayTaskCompleteHint
  }
})

export function usePointTaskStoreHook() {
  return usePointTaskStore(store)
}
