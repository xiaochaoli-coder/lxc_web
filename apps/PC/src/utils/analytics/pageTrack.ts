import type { RouteLocationNormalized } from 'vue-router'
import { isNavigationFailure, START_LOCATION } from 'vue-router'
import { analytics } from '@/utils/analytics'
import { ENABLE_LOG } from '@/utils/analytics/constants'
import { isAppEmbeddedRoutePath } from '@/utils/appEmbeddedRoutes'

interface PageTrackParams {
  url: string
  url_path: string
}

function log(...args: unknown[]) {
  if (!ENABLE_LOG)
    return

  // eslint-disable-next-line no-console
  console.log('[Analytics]', ...args)
}

export function getLocationTrackParams(): PageTrackParams {
  return {
    url: location.href,
    url_path: location.pathname
  }
}

let pendingPage = getLocationTrackParams()
let tabActiveForPageTrack = true

export function isTabActiveForPageTrack() {
  return tabActiveForPageTrack
}

export function snapshotPageBeforeNavigation() {
  pendingPage = getLocationTrackParams()
  log('page_track snapshot', pendingPage)
}

export function trackPageHide(params?: PageTrackParams) {
  const trackParams = params ?? getLocationTrackParams()
  if (isAppEmbeddedRoutePath(trackParams.url_path)) {
    log('page_hide skip app embedded route', trackParams)
    return
  }

  log('page_hide', trackParams)
  analytics.track('page_hide', { ...trackParams })
}

export function trackPageShow(params?: PageTrackParams) {
  const trackParams = params ?? getLocationTrackParams()
  if (isAppEmbeddedRoutePath(trackParams.url_path)) {
    log('page_show skip app embedded route', trackParams)
    return
  }

  log('page_show', trackParams)
  analytics.track('page_show', { ...trackParams })
}

export function handleTabVisibilityChange(onHidden?: () => void) {
  if (document.visibilityState === 'hidden') {
    if (tabActiveForPageTrack) {
      trackPageHide()
      tabActiveForPageTrack = false
      pendingPage = getLocationTrackParams()
    }
    onHidden?.()
    return
  }

  if (document.visibilityState === 'visible' && !tabActiveForPageTrack) {
    trackPageShow()
    tabActiveForPageTrack = true
    pendingPage = getLocationTrackParams()
  }
}

export function setupTabVisibilityPageTrack(onHidden?: () => void) {
  document.addEventListener('visibilitychange', () => {
    handleTabVisibilityChange(onHidden)
  })
}

export function trackPageNavigation(from: RouteLocationNormalized, failure?: unknown) {
  if (failure && isNavigationFailure(failure)) {
    log('page_track skip navigation failure', {
      from: from.fullPath
    })
    return
  }

  if (from !== START_LOCATION && tabActiveForPageTrack) {
    trackPageHide(pendingPage)
  }

  pendingPage = getLocationTrackParams()
  if (tabActiveForPageTrack) {
    trackPageShow(pendingPage)
  }
}
