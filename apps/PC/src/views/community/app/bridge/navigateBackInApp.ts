import { router } from '@/plugins/router'
import { PostEventType } from './enum'
import { ensureUniWebviewSdk } from './uniWebview'

declare global {
  interface Window {
    __valuluTryCommunityBack?: () => boolean
  }
}

let communityEntryPath = ''

async function postCommunityMessage(message: Record<string, unknown>) {
  const hasUniBridge = await ensureUniWebviewSdk()
  if (hasUniBridge && uni?.postMessage) {
    uni.postMessage({ data: message })
    return true
  }

  if (window.parent !== window) {
    window.parent.postMessage(message, '*')
  }
  return false
}

/** webview 首次载入时的路由，用于区分「页内后退」与「退出 App 壳」 */
export function markCommunityEntryPath() {
  communityEntryPath = router.currentRoute.value.fullPath
}

export function canRouterBackInWebview() {
  const current = router.currentRoute.value.fullPath
  if (communityEntryPath && current !== communityEntryPath) {
    return true
  }
  return window.history.state?.back != null
}

export function tryCommunityRouterBack() {
  if (!canRouterBackInWebview()) return false
  router.back()
  return true
}

export function setupCommunityBackBridge() {
  window.__valuluTryCommunityBack = tryCommunityRouterBack
}

/** App 嵌入页：先 vue-router 后退（保留列表滚动），无栈时再通知 App 退出壳 */
export async function navigateBackInAppCommunity() {
  const hasUniBridge = await ensureUniWebviewSdk()
  if (!hasUniBridge) return

  if (tryCommunityRouterBack()) return

  await postCommunityMessage({ eventType: PostEventType.COMMUNITY_NAVIGATE_BACK })
}
