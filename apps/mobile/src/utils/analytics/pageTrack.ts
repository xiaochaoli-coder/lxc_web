import { ENABLE_LOG } from './constants'
import { analytics } from './index'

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

function getCurrentPageRoute(): string {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  if (!currentPage) {
    return ''
  }
  return `/${currentPage.route ?? ''}`
}

export function getLocationTrackParams(): PageTrackParams {
  const urlPath = getCurrentPageRoute()
  // #ifdef H5
  return {
    url: location.href,
    url_path: location.pathname
  }
  // #endif
  return {
    url: urlPath,
    url_path: urlPath
  }
}

let pendingPage = getLocationTrackParams()
let appActiveForPageTrack = true

export function isAppActiveForPageTrack() {
  return appActiveForPageTrack
}

export function snapshotPageBeforeNavigation() {
  pendingPage = getLocationTrackParams()
  log('page_track snapshot', pendingPage)
}

export function trackPageHide(params?: PageTrackParams) {
  const trackParams = params ?? getLocationTrackParams()
  log('page_hide', trackParams)
  analytics.track('page_hide', { ...trackParams })
}

export function trackPageShow(params?: PageTrackParams) {
  const trackParams = params ?? getLocationTrackParams()
  log('page_show', trackParams)
  analytics.track('page_show', { ...trackParams })
}

export function handleAppVisibilityChange(onHidden?: () => void) {
  if (!appActiveForPageTrack) {
    return
  }

  trackPageHide()
  appActiveForPageTrack = false
  pendingPage = getLocationTrackParams()
  onHidden?.()
}

export function handleAppShow() {
  if (appActiveForPageTrack) {
    return
  }

  trackPageShow()
  appActiveForPageTrack = true
  pendingPage = getLocationTrackParams()
}

export function trackPageNavigation(fromPath: string, toPath?: string) {
  if (fromPath && appActiveForPageTrack) {
    trackPageHide(pendingPage)
  }

  pendingPage = toPath
    ? { url: toPath, url_path: toPath }
    : getLocationTrackParams()
  if (appActiveForPageTrack) {
    trackPageShow(pendingPage)
  }
}
