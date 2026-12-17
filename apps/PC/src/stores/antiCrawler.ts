import type { AntiCrawlerReportPayload } from '@valulu/api/antiCrawler'
import { api_antiCrawlerReport } from '@valulu/api/antiCrawler'
import { defineStore } from 'pinia'
import {
  buildBehaviorPayload,
  buildReportId,
  getCachedDeviceFingerprint,
  getClientContext,
  getLanguage,
  getPageContext,
  getTimezone,
  resetAllCollectors,
  startCollectors,
  warmupDeviceFingerprint
} from '@/utils/antiCrawler'
import {
  ENABLE_LOG,
  INITIAL_RETRY_BACKOFF_MS,
  MAX_RETRY_BACKOFF_MS,
  RATE_LIMIT_BACKOFF_MS,
  REPORT_INTERVAL_MS,
  WINDOW_MS
} from '@/utils/antiCrawler/constants'
import { isCurrentAppEmbeddedRoute } from '@/utils/appEmbeddedRoutes'

export const useAntiCrawlerStore = defineStore('antiCrawler', () => {
  const isFlushing = ref(false)
  let windowStartTime = Date.now()
  let flushTimer: ReturnType<typeof setInterval> | null = null
  let retryTimer: ReturnType<typeof setTimeout> | null = null
  let retryAttempt = 0
  let pendingReport: AntiCrawlerReportPayload | null = null
  let initialized = false

  function log(...args: unknown[]) {
    if (ENABLE_LOG) {
      // eslint-disable-next-line no-console
      console.log('[AntiCrawler]', ...args)
    }
  }

  function rollWindow() {
    windowStartTime = Date.now()
    resetAllCollectors()
  }

  function buildReportPayload(windowEndTime: number): AntiCrawlerReportPayload {
    const deviceFingerprint = getCachedDeviceFingerprint() ?? ''
    const { clientId, sessionId } = getClientContext()
    const { pagePath, routeName } = getPageContext()

    return {
      reportId: buildReportId(deviceFingerprint, sessionId, windowStartTime),
      windowStartTime,
      windowEndTime,
      deviceFingerprint: deviceFingerprint || undefined,
      deviceFingerprintVersion: import.meta.env.VITE_DEVICE_FINGERPRINT_VERSION,
      sessionId,
      clientId,
      pagePath,
      routeName,
      timezone: getTimezone(),
      language: getLanguage(),
      behaviorPayload: buildBehaviorPayload()
    }
  }

  async function sendReport(payload: AntiCrawlerReportPayload) {
    log('report', payload)
    await api_antiCrawlerReport(payload).send()
    log('report success', payload.reportId)
  }

  function scheduleRetry(isRateLimit = false) {
    if (retryTimer) {
      return
    }

    const delay = isRateLimit
      ? RATE_LIMIT_BACKOFF_MS
      : Math.min(INITIAL_RETRY_BACKOFF_MS * 2 ** retryAttempt, MAX_RETRY_BACKOFF_MS)
    retryAttempt++

    retryTimer = setTimeout(() => {
      retryTimer = null
      flushWindow().then()
    }, delay)
  }

  function clearRetry() {
    retryAttempt = 0
    if (retryTimer) {
      clearTimeout(retryTimer)
      retryTimer = null
    }
  }

  function isRateLimitError(error: unknown) {
    const message = typeof error === 'string' ? error : (error as Error)?.message ?? ''
    return message.includes('19010') || message.includes('频率')
  }

  async function flushWindow(options?: { early?: boolean }) {
    if (isCurrentAppEmbeddedRoute() || isFlushing.value) {
      return
    }

    isFlushing.value = true

    try {
      if (pendingReport) {
        try {
          await sendReport(pendingReport)
          pendingReport = null
          clearRetry()
          rollWindow()
        } catch (error) {
          console.warn('[AntiCrawler] retry failed:', error)
          scheduleRetry(isRateLimitError(error))
        }
        return
      }

      let windowEndTime = options?.early
        ? Date.now()
        : windowStartTime + WINDOW_MS
      if (windowEndTime - windowStartTime > WINDOW_MS) {
        windowEndTime = windowStartTime + WINDOW_MS
      }
      const payload = buildReportPayload(windowEndTime)

      try {
        await sendReport(payload)
        clearRetry()
        rollWindow()
      } catch (error) {
        console.warn('[AntiCrawler] flush failed:', error)
        pendingReport = payload
        scheduleRetry(isRateLimitError(error))
      }
    } finally {
      isFlushing.value = false
    }
  }

  function init() {
    if (initialized) {
      return
    }

    initialized = true
    warmupDeviceFingerprint().then()
    startCollectors()
    windowStartTime = Date.now()
    flushTimer = setInterval(() => {
      flushWindow().then()
    }, REPORT_INTERVAL_MS)
  }

  return {
    init,
    flushWindow
  }
})
