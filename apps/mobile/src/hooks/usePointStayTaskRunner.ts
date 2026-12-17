import type { PointTaskItem } from '@/pages/point/logic/pointTaskTypes'
import { api_pointTaskList } from '@valulu/api/point'
import { runPointStayFlow } from '@/pages/point/hooks/usePointStayFlow'
import { findStayTaskKeyForRouteFromList, isRouteEligibleForPointStayTask } from '@/pages/point/logic/pointStayEligibility'
import { usePointStayRouteStore } from '@/stores/pointStayRoute'
import { usePointTaskStore } from '@/stores/pointTask'
import { useUserStore } from '@/stores/user'

/** 全局序号：所有 runner 实例共享，避免多 Root 页面并行跑 stay 流程 */
let globalRunSeq = 0
let runnerInitialized = false

/**
 * App 级只初始化一次：监听停留落地页，执行 stay/start → 前台累计 → 达标后 stay/end。
 * 须在 App.vue 调用；勿在 Root.vue（@uni-ku/root 每页一份）重复注册。
 * 提前离开落地页时仅本地中止计时，不调用 stay/end，无提示。
 */
export function initPointStayTaskRunnerOnce() {
  if (runnerInitialized) return
  runnerInitialized = true

  const userStore = useUserStore()
  const pointTaskStore = usePointTaskStore()
  const pointStayRouteStore = usePointStayRouteStore()

  watch(
    [() => pointStayRouteStore.activeRoute, () => userStore.isLogin],
    async () => {
      globalRunSeq++
      const seq = globalRunSeq
      const isAborted = () => seq !== globalRunSeq

      if (!userStore.isLogin) return

      const pending = pointTaskStore.peekPendingStay()
      if (pending) {
        if (!isRouteEligibleForPointStayTask(pointStayRouteStore.activeRoute, pending.taskKey)) return
        if (isAborted()) return
        await runPointStayFlow(pending.taskKey, isAborted)
        return
      }

      let list: PointTaskItem[] = pointTaskStore.taskListSnapshot
      if (!list.length) {
        try {
          const raw = await api_pointTaskList()
          list = Array.isArray(raw) ? (raw as PointTaskItem[]) : []
          pointTaskStore.setTaskListSnapshot(list)
        } catch {
          return
        }
      }
      if (isAborted()) return

      const taskKey = findStayTaskKeyForRouteFromList(pointStayRouteStore.activeRoute, list)
      if (!taskKey) return
      if (isAborted()) return

      await runPointStayFlow(taskKey, isAborted)
    },
    { immediate: true }
  )
}

/** @deprecated 请改用 App.vue 中的 initPointStayTaskRunnerOnce */
export function usePointStayTaskRunner() {
  initPointStayTaskRunnerOnce()
}
