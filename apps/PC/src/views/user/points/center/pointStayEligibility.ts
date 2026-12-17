import type { RouteLocationNormalizedLoaded } from 'vue-router'
import type { PointTaskItem } from '@/views/user/points/center/pointTaskTypes'
import { isPointTaskServerTriggeredOnly } from '@/views/user/points/center/pointServerOnlyTasks'
import { comparePointTaskId, isNovicePointTaskTab } from '@/views/user/points/center/pointTaskGrouping'

/** WhaleFlow 会 redirect 到 Spot/Futures，当前 route.name 为子路由名，用 matched 命中父级 */
function isWhaleFlowStayRoute(route: RouteLocationNormalizedLoaded): boolean {
  return route.matched.some(record => record.name === 'WhaleFlow')
}

/**
 * 与 usePointTaskStrategies 的跳转目标一致；pending 中的 taskKey 与当前 route 经此校验后才发起 stay/start。
 * 同一路由、不同 taskKey（如 DAILY_VIEW_COST 与 NOVICE_MAIN_COST）由 pending 区分，二者均可落在 MainCost。
 */
const routeMatchesByTaskKey: Record<string, (route: RouteLocationNormalizedLoaded) => boolean> = {
  NOVICE_REGISTER: r => r.name === 'Login',
  NOVICE_INVITE: r => r.path.startsWith('/user/invite'),
  NOVICE_MAIN_FUND: isWhaleFlowStayRoute,
  DAILY_VIEW_FUND: isWhaleFlowStayRoute,
  NOVICE_MAIN_COST: r => r.name === 'MainCost',
  DAILY_VIEW_COST: r => r.name === 'MainCost',
  NOVICE_FILTER: r => r.name === 'GEMsFilters',
  DAILY_VIEW_FLOW_HISTORY: r => r.name === 'FundFlowHistory',
  DAILY_VIEW_TOKEN_DETAIL: r => r.name === 'Token',
  DAILY_VIEW_FEATURED_POST: r => r.name === 'CommunityHome' && String(r.params.tab) === 'featured',
  DAILY_POST: r => r.name === 'CommunityHome' && (String(r.params.tab) === 'index' || r.path.includes('/home/index')),
  NOVICE_POST: r => r.name === 'CommunityHome' && String(r.params.tab) === 'index',
  NOVICE_SUBSCRIBE_PAGE: r => r.name === 'VIP'
}

export function isRouteEligibleForPointStayTask(
  route: RouteLocationNormalizedLoaded,
  taskKey: string
): boolean {
  const match = routeMatchesByTaskKey[taskKey]
  if (!match) return false
  return match(route)
}

/**
 * 任务中心点击「去完成」时：仅对「仍可做」且需停留的条目写入 session pending。
 * 「仅服务端完成任务」不参与 pending（见 `isPointTaskServerTriggeredOnly`），避免误触发 stay/start。
 */
export function shouldSetPointStayPendingForTask(task: PointTaskItem): boolean {
  if (!task.taskKey) return false
  if (!task.canComplete) return false
  if (isPointTaskServerTriggeredOnly(task.taskKey)) return false
  return (Number(task.staySeconds) || 0) > 0
}

/**
 * 从任务列表中选出**当前路由**上可做、且为停留类（staySeconds>0）的一条任务，用于未从任务中心点入时的自动停留流程。
 * 多任务命中同一路由时：**新手任务（NOVICE_）先于每日（DAILY_）**，再按 `id` 升序，保证结果稳定（与旧版仅按 taskType 不同：邀请等 NOVICE_ 可能与 DAILY_ 同属 taskType=2）。
 */
export function findStayTaskKeyForRouteFromList(
  route: RouteLocationNormalizedLoaded,
  list: PointTaskItem[]
): string | null {
  const candidates = list.filter(task => {
    if (!task.taskKey) return false
    if (!task.canComplete) return false
    if (isPointTaskServerTriggeredOnly(task.taskKey)) return false
    if ((Number(task.staySeconds) || 0) <= 0) return false
    return isRouteEligibleForPointStayTask(route, task.taskKey)
  })
  if (!candidates.length) return null
  candidates.sort((a, b) => {
    const order = (task: PointTaskItem) => (isNovicePointTaskTab(task) ? 0 : 1)
    const od = order(a) - order(b)
    if (od) return od
    return comparePointTaskId(a, b)
  })
  return candidates[0].taskKey ?? null
}
