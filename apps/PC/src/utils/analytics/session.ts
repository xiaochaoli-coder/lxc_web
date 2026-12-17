import type { StorageKeyType } from '@valulu/enums'
import type { VLocalStorage } from '@/utils/storage'

export interface AnalyticsSessionState {
  sessionId: string
  lastActivity: number
}

type StorageGet = typeof VLocalStorage.get
type StorageSet = typeof VLocalStorage.set

/** 随机 id：优先 crypto.randomUUID，其次 getRandomValues */
export function createRandomId(): string {
  const cryptoObj = globalThis.crypto
  if (cryptoObj?.randomUUID) {
    return cryptoObj.randomUUID()
  }
  if (cryptoObj?.getRandomValues) {
    const bytes = new Uint8Array(16)
    cryptoObj.getRandomValues(bytes)
    return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('')
  }
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 11)}`
}

export function getOrCreateClientId(
  get: StorageGet,
  set: StorageSet,
  clientIdKey: StorageKeyType.ANALYTICS_CLIENT_ID
): string {
  const stored = get(clientIdKey)
  if (stored) {
    return stored
  }

  const clientId = createRandomId()
  set(clientIdKey, clientId)
  return clientId
}

/** GA4 30 分钟会话：返回 sessionId 并刷新 lastActivity */
export function resolveSession(
  get: StorageGet,
  set: StorageSet,
  sessionKey: StorageKeyType.ANALYTICS_SESSION,
  sessionTimeoutMs: number,
  now = Date.now()
): string {
  const stored = get(sessionKey)
  const sessionExpired = !stored || now - stored.lastActivity > sessionTimeoutMs
  const sessionId = sessionExpired
    ? Math.floor(now / 1000).toString()
    : stored.sessionId

  set(sessionKey, { sessionId, lastActivity: now })
  return sessionId
}
