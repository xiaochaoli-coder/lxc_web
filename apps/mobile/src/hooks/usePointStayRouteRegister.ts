import type { PointStayRouteKind } from '@/pages/point/logic/pointStayEligibility'
import { usePointStayRouteStore } from '@/stores/pointStayRoute'

/** 落地页 onShow/onHide 注册停留路由，供 stay runner 匹配 taskKey */
export function usePointStayRouteRegister(kind: PointStayRouteKind) {
  const pointStayRouteStore = usePointStayRouteStore()

  onShow(() => {
    pointStayRouteStore.registerRoute(kind)
  })

  onHide(() => {
    if (pointStayRouteStore.activeRoute === kind) {
      pointStayRouteStore.registerRoute(null)
    }
  })

  onUnmounted(() => {
    if (pointStayRouteStore.activeRoute === kind) {
      pointStayRouteStore.registerRoute(null)
    }
  })
}
