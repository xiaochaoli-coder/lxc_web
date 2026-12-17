<script setup lang="ts">
import type ForcePrompt from '@/components/ForcePrompt'
import { StorageKeyType, ThemeType } from '@valulu/enums'
import GuideModal from '@/components/GuideModal'
import NotificationModal from '@/components/NotificationModal'
import Tour from '@/components/Tour'
import Upgrade from '@/components/Upgrade'
import VipBenefit from '@/components/VipBenefit'
import VipGuide from '@/components/vipGuide'
import VipGuideLandScape from '@/components/VipGuideLandScape'
import { useVipInitWotMessage } from '@/hooks/useCustomMessage'
import { useGuide } from '@/hooks/useGuide'
import { useInitTheme } from '@/hooks/useInitTheme'
import { useGuideLandScape } from '@/hooks/useVipGuide'
import { useWotMessageProvider } from '@/hooks/useWotMessage'
import ConfigProvider from '@/layouts/components/ConfigProvider.vue'
import Notification from '@/layouts/components/Notification.vue'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { getPlatform } from '@/utils/platform'
import { VUniStorage } from '@/utils/storage'

const userStore = useUserStore()

const appStore = useAppStore()

const { setupGuide } = useGuide()
const { setupGuideLandScape } = useGuideLandScape()

let offGuide: (() => void) | null = null
let offGuideLandScape: (() => void) | null = null

const guideModalRef = useTemplateRef<InstanceType<typeof GuideModal>>('guideModal')
const vipGuideLandScapeRef = useTemplateRef<InstanceType<typeof VipGuideLandScape>>('vipGuideLandScape')

// #ifdef APP
onShow(() => {
  setTimeout(() => {
    plus.navigator.setStatusBarStyle(appStore.isDark ? ThemeType.LIGHT : ThemeType.DARK)
  }, 0)
  offGuide?.()
  offGuideLandScape?.()
  offGuide = setupGuide((guide, title) => {
    guideModalRef.value?.open(guide, title)
  })
  offGuideLandScape = setupGuideLandScape(() => {
    vipGuideLandScapeRef.value?.open()
  })
})

onHide(() => {
  offGuide?.()
  offGuide = null
  offGuideLandScape?.()
  offGuideLandScape = null
})

onLoad(() => {
  setTimeout(() => {
    plus.navigator.setStatusBarStyle(appStore.isDark ? ThemeType.LIGHT : ThemeType.DARK)
  }, 0)
})
// #endif

useInitTheme()
useWotMessageProvider()
useVipInitWotMessage('vip-guide')

const statusBarHeight = `${uni.getSystemInfoSync().statusBarHeight}px`

async function init() {
  if (!VUniStorage.get(StorageKeyType.ACCOUNT_TOKEN)) return
  await userStore.getUserInfo()
}

const upgradeRef = ref<InstanceType<typeof Upgrade>>()
const promptRef = ref<InstanceType<typeof ForcePrompt>>()

provide('upgradeCom', upgradeRef)

const hasUpdate = inject<Ref<boolean>>('hasUpdate') as Ref<boolean>

function showUpgrade(update: boolean) {
  if (update) {
    upgradeRef.value?.open()
    hasUpdate.value = false
  }
}

// function showPrompt() {
//   console.log('showPrompt', userStore.isLogin)
//   if (!userStore.isLogin) return
//   if (userStore.userInfo?.noAgreeIds && userStore.userInfo?.noAgreeIds.length > 0) {
//     promptRef.value?.open()
//   }
// }

watch(hasUpdate, newValue => {
  showUpgrade(newValue)
})

/**
 * 冷启动已登录时：getUserInfo 后 isLogin 瞬间变 true，若立刻在 #root 内挂 Notification，
 * 会与 KuRootView 首屏 patch 抢 DOM，出现 insertBefore 失败，组件 onMounted 了但 FAB 不可见。
 * 等 init 结束并让出一帧再挂载浮层。
 */
const overlaysReady = ref(false)

onMounted(async () => {
  await init()
  showUpgrade(hasUpdate.value)
  await nextTick()
  overlaysReady.value = true
  // if (hasUpdate.value) return
  // showPrompt()
})

const showTour = computed(() => {
  return overlaysReady.value
    && userStore.isLogin
    && !hasUpdate.value
    && (!userStore.userInfo?.noAgreeIds || userStore.userInfo?.noAgreeIds?.length === 0)
})
const showVipBenefit = computed(() => {
  return overlaysReady.value && userStore.isLogin && !hasUpdate.value
})

const route = useRoute()

const showNotification = computed(() => {
  if (!overlaysReady.value || !userStore.isLogin) return false
  const path = (route.path || '').replace(/^\//, '')
  return path !== 'pages/intro/index'
})
</script>

<template>
  <ConfigProvider>
    <view id="root" :key="appStore.key" :class="getPlatform()">
      <KuRootView />
      <v-toast />
      <wd-notify :z-index="1000" />
      <wd-dialog />
      <GuideModal ref="guideModal" />
      <VipGuideLandScape ref="vipGuideLandScape" />
      <Upgrade ref="upgradeRef" />
      <!--      <Upgrade ref="upgradeRef" @close="showPrompt" /> -->
      <!--      <ForcePrompt ref="promptRef" /> -->
      <Tour v-if="showTour" />
      <VipBenefit v-if="showVipBenefit" />
      <VipGuide />
      <NotificationModal />
    </view>
    <!-- 与带 key 的 #root / KuRootView 分离，避免冷启动同帧 insertBefore -->
    <Notification v-if="showNotification" />
  </ConfigProvider>
</template>

<style scoped lang="less">
#root {
  margin: 0 auto;
  height: 100%;

  &.h5 {
    min-height: 100dvh;
  }

  &.app {
    min-height: 100vh;
  }
}

.value-scan {
  --status-bar-height: v-bind(statusBarHeight);
}

//:deep(.zp-paging-container-content) {
//  height: 100%;
//}
</style>
