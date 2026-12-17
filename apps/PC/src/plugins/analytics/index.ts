import type { App } from 'vue'
import { StorageKeyType } from '@valulu/enums'
import { store } from '@/plugins/pinia'
import { useAnalyticsStore } from '@/stores/analytics'
import { useUserStore } from '@/stores/user'
import { analytics } from '@/utils/analytics'
import { isTabActiveForPageTrack, setupTabVisibilityPageTrack, trackPageHide } from '@/utils/analytics/pageTrack'
import { isCurrentAppEmbeddedRoute } from '@/utils/appEmbeddedRoutes'
import { VLocalStorage } from '@/utils/storage'

const WINDOW_COUNT = 'windowCount'

export default function (_app: App) {
  const analyticsStore = useAnalyticsStore(store)
  analyticsStore.init()
  analytics.userSetOnce({
    first_visit_time: Date.now()
  })
  analytics.userSet({
    theme: VLocalStorage.get(StorageKeyType.THEME),
    language: VLocalStorage.get(StorageKeyType.LOCALE)
  })

  function flushIfAllowed() {
    if (isCurrentAppEmbeddedRoute()) {
      return
    }

    analyticsStore.flush().then()
  }

  function onWindowCloseAll(callback: () => void) {
    const count = Number(localStorage.getItem(WINDOW_COUNT))
    if (!count) {
      callback()
      return
    }
    const newCount = Math.max(0, count - 1)
    localStorage.setItem(WINDOW_COUNT, newCount.toString())
    if (newCount === 0) {
      callback()
    }
  }

  setupTabVisibilityPageTrack(() => {
    flushIfAllowed()
  })

  window.addEventListener('pagehide', () => {
    flushIfAllowed()
  })

  window.addEventListener('beforeunload', () => {
    if (isTabActiveForPageTrack()) {
      trackPageHide()
    }

    onWindowCloseAll(() => {
      const userStore = useUserStore()
      if (!userStore.isLogin) return
      analytics.userSet({
        last_login_time: Date.now()
      })
      analytics.track('logout')
      flushIfAllowed()
    })
  })
}
