<script setup lang="ts">
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { ReceiveEventType } from './bridge/enum'
import { handleCommunityClearInfo, handleCommunityInitInfo } from './bridge/handler'
import { onCommunityAppMessage } from './bridge/listener'
import { setupCommunityBackBridge } from './bridge/navigateBackInApp'
import { postCommunityReady } from './bridge/post'
import AppActionDialog from './components/AppActionDialog.vue'
import AppToast from './components/AppToast.vue'
import { useInitAppDialog } from './hooks/useAppDialog'
import { useInitAppToast } from './hooks/useAppToast'

useInitAppToast()
useInitAppDialog()

/** App INIT 超时仍展示子页，避免桥接失败时白屏 */
const INIT_FALLBACK_MS = 3000

const sessionReady = ref(false)
let cleanupMessageListener: (() => void)[] | undefined
let initFallbackTimer: ReturnType<typeof setTimeout> | undefined

function markSessionReady() {
  if (sessionReady.value) return
  sessionReady.value = true
  if (initFallbackTimer) {
    clearTimeout(initFallbackTimer)
    initFallbackTimer = undefined
  }
}

onMounted(async () => {
  const appStore = useAppStore()
  const userStore = useUserStore()

  // 尽早标记嵌入态，并清掉 WebView 同源残留登录态，防止详情请求抢跑触发 PC 下线弹窗
  appStore.setRunInApp(true)
  userStore.clearLoginInfo()

  setupCommunityBackBridge()

  const initMessageListener = onCommunityAppMessage(ReceiveEventType.COMMUNITY_INIT_INFO, async payload => {
    try {
      await handleCommunityInitInfo(payload)
    } finally {
      markSessionReady()
    }
  })
  const clearMessageListener = onCommunityAppMessage(ReceiveEventType.COMMUNITY_CLEAR_INFO, () => {
    handleCommunityClearInfo()
  })

  await postCommunityReady()
  cleanupMessageListener = [initMessageListener, clearMessageListener]

  initFallbackTimer = setTimeout(() => {
    markSessionReady()
  }, INIT_FALLBACK_MS)
})

onUnmounted(() => {
  cleanupMessageListener?.forEach(listener => listener())
  if (initFallbackTimer) {
    clearTimeout(initFallbackTimer)
    initFallbackTimer = undefined
  }
  console.log('PC community-app onUnmounted')
})
</script>

<template>
  <div class="community-app">
    <router-view v-if="sessionReady" />
    <AppToast />
    <AppActionDialog />
  </div>
</template>

<style scoped lang="less">
.community-app {
  width: 100%;
  height: 100vh;
  overflow: hidden;
}
</style>

<style lang="less">
.t-image-viewer__modal-close-bt,
.t-image-viewer__utils {
  display: none !important;
}
</style>
