import { StorageKeyType } from '@valulu/enums'
import { VLocalStorage } from '@/utils/storage'
import { SESSION_TIMEOUT_MS } from './constants'
import { getOrCreateClientId, resolveSession } from './session'

export interface PageContext {
  pagePath: string
  routeName: string
}

let pageContext: PageContext = {
  pagePath: '',
  routeName: ''
}

export function setPageContext(pagePath: string, routeName: string) {
  pageContext = {
    pagePath,
    routeName
  }
}

export function getPageContext(): PageContext {
  return pageContext
}

export function getTimezone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone
  } catch {
    return undefined
  }
}

export function getLanguage() {
  return VLocalStorage.get(StorageKeyType.LOCALE) ?? navigator.language
}

export function getClientContext() {
  return {
    clientId: getOrCreateClientId(
      VLocalStorage.get,
      VLocalStorage.set,
      StorageKeyType.ANALYTICS_CLIENT_ID
    ),
    sessionId: resolveSession(
      VLocalStorage.get,
      VLocalStorage.set,
      StorageKeyType.ANALYTICS_SESSION,
      SESSION_TIMEOUT_MS
    )
  }
}
