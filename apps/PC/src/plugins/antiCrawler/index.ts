import type { App } from 'vue'
import { store } from '@/plugins/pinia'
import { useAntiCrawlerStore } from '@/stores/antiCrawler'
import { handlePageHidden } from '@/utils/antiCrawler'
import { setPageContext } from '@/utils/antiCrawler/pageContext'
import { isCurrentAppEmbeddedRoute } from '@/utils/appEmbeddedRoutes'

export default function (_app: App) {
  const antiCrawlerStore = useAntiCrawlerStore(store)
  setPageContext(window.location.pathname, '')
  antiCrawlerStore.init()

  function flushIfAllowed() {
    if (isCurrentAppEmbeddedRoute()) {
      return
    }

    handlePageHidden()
    antiCrawlerStore.flushWindow({ early: true }).then()
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      flushIfAllowed()
    }
  })

  window.addEventListener('pagehide', () => {
    flushIfAllowed()
  })
}
