import type { PointTaskItem } from './pointTaskTypes'
import { isPointTaskServerTriggeredOnly } from './pointServerOnlyTasks'
import { comparePointTaskId, isNovicePointTaskTab } from './pointTaskGrouping'

/** App 停留任务落地页标识，由各落地组件 onShow 注册 */
export type PointStayRouteKind
  = | 'mainCost'
    | 'whaleFlow'
    | 'fundFlowHistory'
    | 'tokenDetail'
    | 'gemsFilters'
    | 'vip'
    | 'invite'
    | 'register'
    | 'webView'
    | 'communityFeatured'

const routeMatchesByTaskKey: Record<string, PointStayRouteKind> = {
  NOVICE_REGISTER: 'register',
  NOVICE_INVITE: 'invite',
  NOVICE_MAIN_FUND: 'whaleFlow',
  DAILY_VIEW_FUND: 'whaleFlow',
  NOVICE_MAIN_COST: 'mainCost',
  DAILY_VIEW_COST: 'mainCost',
  NOVICE_FILTER: 'gemsFilters',
  DAILY_VIEW_FLOW_HISTORY: 'fundFlowHistory',
  DAILY_VIEW_TOKEN_DETAIL: 'tokenDetail',
  NOVICE_SUBSCRIBE_PAGE: 'vip',
  DAILY_VIEW_FEATURED_POST: 'communityFeatured'
}

export function getStayRouteKindForTaskKey(taskKey: string): PointStayRouteKind | null {
  return routeMatchesByTaskKey[taskKey] ?? null
}

export function isRouteEligibleForPointStayTask(
  activeRoute: PointStayRouteKind | null,
  taskKey: string
): boolean {
  if (!activeRoute) return false
  const expected = routeMatchesByTaskKey[taskKey]
  if (!expected) return false
  return expected === activeRoute
}

export function shouldSetPointStayPendingForTask(task: PointTaskItem): boolean {
  if (!task.taskKey) return false
  if (!task.canComplete) return false
  if (isPointTaskServerTriggeredOnly(task.taskKey)) return false
  return (Number(task.staySeconds) || 0) > 0
}

export function findStayTaskKeyForRouteFromList(
  activeRoute: PointStayRouteKind | null,
  list: PointTaskItem[]
): string | null {
  if (!activeRoute) return null

  const candidates = list.filter(task => {
    if (!task.taskKey) return false
    if (!task.canComplete) return false
    if (isPointTaskServerTriggeredOnly(task.taskKey)) return false
    if ((Number(task.staySeconds) || 0) <= 0) return false
    return isRouteEligibleForPointStayTask(activeRoute, task.taskKey)
  })
  if (!candidates.length) return null

  candidates.sort((a, b) => {
    const order = (task: PointTaskItem) => (isNovicePointTaskTab(task) ? 0 : 1)
    const orderDiff = order(a) - order(b)
    if (orderDiff) return orderDiff
    return comparePointTaskId(a, b)
  })
  return candidates[0].taskKey ?? null
}
