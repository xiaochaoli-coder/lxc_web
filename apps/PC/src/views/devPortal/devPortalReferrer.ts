import type { RouteLocationNormalized } from 'vue-router'

const DEV_PORTAL_PATH = '/agentHub/dev-portal'

export function isDevPortalPath(path: string) {
  return path.includes(DEV_PORTAL_PATH)
}

let entryReferrerPath: string | null = null

export function captureDevPortalEntryReferrer(to: RouteLocationNormalized, from: RouteLocationNormalized) {
  if (!isDevPortalPath(to.path) || isDevPortalPath(from.path)) return
  entryReferrerPath = from.path
}

export function consumeDevPortalEntryReferrer() {
  const path = entryReferrerPath
  entryReferrerPath = null
  return path
}
