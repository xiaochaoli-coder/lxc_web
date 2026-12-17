import type { AnalyticsEvent } from '@valulu/api/analytics'
import { api_analyticsCollect, api_analyticsUserProperties } from '@valulu/api/analytics'
import { StorageKeyType } from '@valulu/enums'
import { defineStore } from 'pinia'
import {
  BATCH_SIZE,
  DEFAULT_ENGAGEMENT_MS,
  ENABLE_LOG,
  FLUSH_INTERVAL_MS,
  INITIAL_RETRY_BACKOFF_MS,
  MAX_RETRY_BACKOFF_MS,
  RATE_LIMIT_BACKOFF_MS,
  SESSION_TIMEOUT_MS
} from '@/utils/analytics/constants'
import { createRandomId, getOrCreateClientId, resolveSession } from '@/utils/analytics/session'
import { validateEventName, validateEventParams, validateUserProperties } from '@/utils/analytics/validate'
import { isCurrentAppEmbeddedRoute } from '@/utils/appEmbeddedRoutes'
import { getDeviceFingerprint } from '@/utils/deviceFingerprint'
import { VLocalStorage } from '@/utils/storage'

export const useAnalyticsStore = defineStore('analytics', () => {
  const eventQueue = ref<AnalyticsEvent[]>([])
  const deviceId = ref<string | null>(null)
  const isFlushing = ref(false)
  const lastEventTime = ref(0)

  let flushTimer: ReturnType<typeof setInterval> | null = null
  let retryTimer: ReturnType<typeof setTimeout> | null = null
  let retryAttempt = 0
  let pendingDeviceId: Promise<string> | null = null
  let initialized = false

  function log(...args: unknown[]) {
    if (ENABLE_LOG) {
      // eslint-disable-next-line no-console
      console.log('[Analytics]', ...args)
    }
  }

  function ensureDeviceId() {
    if (deviceId.value) {
      return Promise.resolve(deviceId.value)
    }
    if (!pendingDeviceId) {
      pendingDeviceId = getDeviceFingerprint()
        .then(id => {
          deviceId.value = id
          return id
        })
        .finally(() => {
          pendingDeviceId = null
        })
    }
    return pendingDeviceId
  }

  function getCommonContext() {
    const clientId = getOrCreateClientId(
      VLocalStorage.get,
      VLocalStorage.set,
      StorageKeyType.ANALYTICS_CLIENT_ID
    )
    const sessionId = resolveSession(
      VLocalStorage.get,
      VLocalStorage.set,
      StorageKeyType.ANALYTICS_SESSION,
      SESSION_TIMEOUT_MS
    )

    return {
      clientId,
      sessionId,
      deviceId: deviceId.value ?? undefined,
      appVersion: import.meta.env.VITE_APP_VERSION as string | undefined,
      platform: 'web' as const
    }
  }

  function computeEngagementTime() {
    if (!lastEventTime.value) {
      return DEFAULT_ENGAGEMENT_MS
    }
    return Math.max(DEFAULT_ENGAGEMENT_MS, Date.now() - lastEventTime.value)
  }

  function track(name: string, params: Record<string, unknown> = {}) {
    validateEventName(name)
    validateEventParams(params)

    const event: AnalyticsEvent = {
      eventId: createRandomId(),
      name,
      eventTime: Date.now(),
      params: {
        ...params,
        engagement_time_msec: computeEngagementTime()
      }
    }

    eventQueue.value.push(event)
    lastEventTime.value = Date.now()

    log('track', {
      event,
      queueLength: eventQueue.value.length
    })

    if (eventQueue.value.length >= BATCH_SIZE) {
      flush().then()
    }
  }

  async function sendBatch(events: AnalyticsEvent[]) {
    await ensureDeviceId()
    const payload = {
      ...getCommonContext(),
      events
    }
    log('collect', payload)
    const result = await api_analyticsCollect(payload).send()
    log('collect response', result)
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
      flush().then()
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

  async function flush() {
    if (isCurrentAppEmbeddedRoute() || isFlushing.value || !eventQueue.value.length) {
      return
    }

    isFlushing.value = true

    try {
      while (eventQueue.value.length) {
        const batch = eventQueue.value.slice(0, BATCH_SIZE)
        try {
          await sendBatch(batch)
          const sentIds = new Set(batch.map(event => event.eventId))
          eventQueue.value = eventQueue.value.filter(event => !sentIds.has(event.eventId))
          clearRetry()
        } catch (error) {
          console.warn('[Analytics] flush failed:', error)
          scheduleRetry(isRateLimitError(error))
          break
        }
      }
    } finally {
      isFlushing.value = false
    }
  }

  async function reportUserProperties(
    operation: 'userSet' | 'userSetOnce',
    properties: Record<string, unknown>
  ) {
    validateUserProperties(properties)
    if (!Object.keys(properties).length) {
      return
    }

    try {
      await ensureDeviceId()
      const { clientId, deviceId: resolvedDeviceId, appVersion, platform } = getCommonContext()
      await api_analyticsUserProperties({
        clientId,
        operation,
        properties,
        deviceId: resolvedDeviceId,
        appVersion,
        platform
      }).send()
    } catch (error) {
      console.warn('[Analytics] user properties failed:', error)
    }
  }

  function userSet(properties: Record<string, unknown>) {
    reportUserProperties('userSet', properties).then()
  }

  function userSetOnce(properties: Record<string, unknown>) {
    reportUserProperties('userSetOnce', properties).then()
  }

  function init() {
    if (initialized) {
      return
    }
    initialized = true
    ensureDeviceId().then()
    flushTimer = setInterval(() => {
      flush().then()
    }, FLUSH_INTERVAL_MS)
  }

  return {
    track,
    userSet,
    userSetOnce,
    flush,
    init
  }
})
