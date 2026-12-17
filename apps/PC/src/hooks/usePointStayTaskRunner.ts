import type { PointTaskItem } from '../views/user/points/center/pointTaskTypes'
import { api_pointTaskList } from '@valulu/api/point'
import { useRoute } from 'vue-router'
import { usePointTaskStore } from '@/stores/pointTask'
import { useUserStore } from '@/stores/user'
import { runPointStayFlow } from '../views/user/points/center/hooks/usePointStayFlow'
import { findStayTaskKeyForRouteFromList, isRouteEligibleForPointStayTask } from '../views/user/points/center/pointStayEligibility'

/**
 * 集中监听路由，在**停留类落地页**执行 `stay/start`、前台累计、`stay/end`（无 UI）。
 * **仅登录用户**会请求 `GET /vs-point/task/list` 并跑停留逻辑；未登录直接跳过，`isLogin` 变为 true 后会再跑一轮。
 * - 从任务中心点了「去完成」：session `pending` 与当前路由一致时，按 `pending.taskKey` 执行（原逻辑）。
 * - **未**从任务点入、直接打开落地页：用 `GET /vs-point/task/list`（先读 store 快照，无则现拉取）匹配当前路由上可做且带停留的 taskKey，再执行，回到任务中心时列表与后端已对齐。
 * 在 App 根 setup 中调用一次即可。
 */
export function usePointStayTaskRunner() {
  const route = useRoute()
  const userStore = useUserStore()
  const pointTaskStore = usePointTaskStore()
  const routeRunSeq = ref(0)

  const routeKey = computed(() => ({
    name: route.name,
    fullPath: route.fullPath,
    params: route.params
  }))

  watch(
    [routeKey, () => userStore.isLogin],
    async () => {
      routeRunSeq.value++
      const seq = routeRunSeq.value
      const isAborted = () => seq !== routeRunSeq.value

      if (!userStore.isLogin)
        return

      const pending = pointTaskStore.peekPendingStay()
      if (pending) {
        if (!isRouteEligibleForPointStayTask(route, pending.taskKey)) return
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

      const taskKey = findStayTaskKeyForRouteFromList(route, list)
      if (!taskKey) return
      if (isAborted()) return

      await runPointStayFlow(taskKey, isAborted)
    },
    { immediate: true, deep: true }
  )
}
