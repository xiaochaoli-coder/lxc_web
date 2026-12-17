import type { Ref } from 'vue'
import type { WebViewMessageEvent } from '@/components/WebView/types'
import { COMMUNITY_EVENT } from '../const/events'
import { runEmbeddedCommunityBack } from '../utils/communityEmbeddedBack'
import { navigateCommunityBack } from '../utils/navigateCommunityBack'
import { useNeededInfo } from './useNeededInfo'

const INIT_RETRY_DELAYS = [0, 300, 800]

export interface CommunityWebViewHost {
  postMessage: (data: unknown) => boolean
  evalJS: (script: string) => boolean
}

export function useCommunityWebBridge(
  src: Ref<string>,
  getWebViewHost: () => CommunityWebViewHost | null
) {
  const router = useRouter()
  const { getNeededInfo } = useNeededInfo()

  let initRetryTimers: ReturnType<typeof setTimeout>[] = []
  let initSent = false

  function sendInitInfo(force = false) {
    if (!force && initSent) return
    const host = getWebViewHost()
    if (!src.value.includes('/appCommunity') || !host) return

    const sent = host.postMessage({
      eventType: COMMUNITY_EVENT.INIT_INFO,
      ...getNeededInfo()
    })
    if (sent) initSent = true
  }

  function scheduleInitRetries() {
    initRetryTimers.forEach(timer => clearTimeout(timer))
    initRetryTimers = INIT_RETRY_DELAYS.map(delay =>
      setTimeout(() => sendInitInfo(), delay)
    )
  }

  function sendClearInfo() {
    if (!src.value.includes('/appCommunity')) return
    getWebViewHost()?.postMessage({
      eventType: COMMUNITY_EVENT.CLEAR_INFO
    })
  }

  function exitCommunityPage() {
    navigateCommunityBack({ beforeBack: sendClearInfo })
  }

  function handleCommunityBack() {
    exitCommunityPage()
  }

  function handlePostSuccess(payload: Record<string, unknown>) {
    uni.$emit('communityPostSuccess', payload)
    handleCommunityBack()
  }

  function onWebViewLoad() {
    initSent = false
    scheduleInitRetries()
  }

  function onWebViewMessage(event: WebViewMessageEvent<{
    eventType?: string
    vsTokenId?: string
    topicKey?: string
  }>) {
    if (!src.value.includes('/appCommunity')) return
    const payload = event.detail.data[0]
    if (!payload?.eventType) return

    if (payload.eventType === COMMUNITY_EVENT.READY) {
      sendInitInfo(true)
      return
    }
    if (payload.eventType === COMMUNITY_EVENT.NAVIGATE_BACK) {
      handleCommunityBack()
      return
    }
    if (payload.eventType === COMMUNITY_EVENT.NAVIGATE_LOGIN) {
      router.push('/pages/login/login')
      return
    }
    if (payload.eventType === COMMUNITY_EVENT.NAVIGATE_TOKEN) {
      if (!payload.vsTokenId) return
      router.push({
        path: '/pages/token/index',
        query: { keyword: payload.vsTokenId }
      })
      return
    }
    if (payload.eventType === COMMUNITY_EVENT.NAVIGATE_TOPIC) {
      if (!payload.topicKey) return
      router.push({
        path: '/pages/community/Topic',
        query: { topicKey: payload.topicKey }
      })
      return
    }
    if (payload.eventType === COMMUNITY_EVENT.POST_SUCCESS) {
      handlePostSuccess(payload)
    }
  }

  onShow(() => {
    if (!src.value.includes('/appCommunity')) return
    initSent = false
    scheduleInitRetries()
  })

  onHide(() => {
    // sendClearInfo()
  })

  onBackPress(options => {
    if (options.from === 'navigateBack') return false

    // #ifdef APP-PLUS
    runEmbeddedCommunityBack(getWebViewHost())
    return true
    // #endif

    return false
  })

  onUnmounted(() => {
    initRetryTimers.forEach(timer => clearTimeout(timer))
    initRetryTimers = []
  })

  return {
    onWebViewLoad,
    onWebViewMessage
  }
}
