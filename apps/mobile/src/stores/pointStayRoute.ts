import type { PointStayRouteKind } from '@/pages/point/logic/pointStayEligibility'
import { defineStore } from 'pinia'
import { store } from '@/plugins/pinia'

export interface PointHomeNavIntent {
  tab: string
  /** Home：Community / AITracking 等 */
  subTab?: string
  aiLongShortTab?: string
  /** 社区页内 Tab */
  communityTab?: 'home' | 'featured' | 'topic' | 'follow' | 'rank' | 'feedback'
}

const HOME_NAV_STORAGE_KEY = 'valulu_point_home_nav'

export const usePointStayRouteStore = defineStore('pointStayRoute', () => {
  const activeRoute = ref<PointStayRouteKind | null>(null)

  function registerRoute(kind: PointStayRouteKind | null) {
    activeRoute.value = kind
  }

  function clearRouteIfMatches(...kinds: PointStayRouteKind[]) {
    if (!activeRoute.value) return
    if (kinds.includes(activeRoute.value))
      activeRoute.value = null
  }

  function setHomeNavIntent(intent: PointHomeNavIntent) {
    uni.setStorageSync(HOME_NAV_STORAGE_KEY, intent)
  }

  function consumeHomeNavIntent(): PointHomeNavIntent | null {
    try {
      const raw = uni.getStorageSync(HOME_NAV_STORAGE_KEY)
      if (!raw) return null
      uni.removeStorageSync(HOME_NAV_STORAGE_KEY)
      return raw as PointHomeNavIntent
    } catch {
      return null
    }
  }

  return {
    activeRoute,
    registerRoute,
    clearRouteIfMatches,
    setHomeNavIntent,
    consumeHomeNavIntent
  }
})

export function usePointStayRouteStoreHook() {
  return usePointStayRouteStore(store)
}
