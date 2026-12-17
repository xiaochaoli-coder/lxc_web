import type { Method } from 'alova'
import { recordApiCall } from './collectors/api'
import { startClickCollector, stopClickCollector } from './collectors/click'
import { startKeyboardCollector, stopKeyboardCollector } from './collectors/keyboard'
import { notifyPageHidden, notifyPageVisible, startPageCollector, stopPageCollector } from './collectors/page'
import { startPointerCollector, stopPointerCollector } from './collectors/pointer'
import { normalizeApiPath } from './helpers'

export function startCollectors() {
  startPointerCollector()
  startKeyboardCollector()
  startClickCollector()
  startPageCollector()
}

export function stopCollectors() {
  stopPointerCollector()
  stopKeyboardCollector()
  stopClickCollector()
  stopPageCollector()
}

export function trackApiCall(method: Method, success: boolean) {
  try {
    recordApiCall(method.type, normalizeApiPath(method.url), success)
  } catch {
    // 采集失败不影响业务
  }
}

export function handlePageHidden() {
  notifyPageHidden()
}

export function handlePageVisible() {
  notifyPageVisible()
}

export { applyDeviceFingerprintHeaders, getCachedDeviceFingerprint, warmupDeviceFingerprint } from './headers'
export { buildReportId } from './helpers'
export { getClientContext, getLanguage, getPageContext, getTimezone, setPageContext } from './pageContext'
export { buildBehaviorPayload, resetAllCollectors } from './payload'
