import type { Method } from 'alova'
import { StorageKeyType } from '@valulu/enums'
import { getDeviceFingerprint } from '@/utils/deviceFingerprint'
import { VLocalStorage } from '@/utils/storage'
import { SESSION_TIMEOUT_MS } from './constants'
import { resolveSession } from './session'

let cachedFingerprint: string | null = null
let pendingFingerprint: Promise<string> | null = null

export function warmupDeviceFingerprint() {
  if (cachedFingerprint || pendingFingerprint) {
    return pendingFingerprint ?? Promise.resolve(cachedFingerprint!)
  }

  pendingFingerprint = getDeviceFingerprint()
    .then(fingerprint => {
      cachedFingerprint = fingerprint
      return fingerprint
    })
    .finally(() => {
      pendingFingerprint = null
    })

  return pendingFingerprint
}

export function getCachedDeviceFingerprint() {
  return cachedFingerprint
}

function getClientSessionId() {
  return resolveSession(
    VLocalStorage.get,
    VLocalStorage.set,
    StorageKeyType.ANALYTICS_SESSION,
    SESSION_TIMEOUT_MS
  )
}

export function applyDeviceFingerprintHeaders(method: Method) {
  method.config.headers = {
    ...method.config.headers,
    'X-Device-Fingerprint-Version': import.meta.env.VITE_DEVICE_FINGERPRINT_VERSION,
    'X-Client-Session-Id': getClientSessionId()
  }

  if (cachedFingerprint) {
    method.config.headers['X-Device-Fingerprint'] = cachedFingerprint
  }
}
