<script setup lang="tsx">
import { api_update } from '@valulu/api/account'
import SvgIcon from '@/components/SvgIcon'
import { useComponentLifecycle } from '@/hooks/useLifecycle'
import { useAnalyticsPageTrackingStore } from '@/stores/analyticsPageTracking'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { $t } from '@/utils'
import { px2rpx } from '@/utils/mobile'
import Navbar from '../Navbar.vue'
import Menu from './components/Menu/index.vue'
import PromptBanner from './components/PromptBanner.vue'
import UserInfo from './components/UserInfo.vue'

const userStore = useUserStore()

const navbarHeight = ref(0) // 可能存在安全区

function onNavbarLoad(e: UniNamespace.NodeInfo) {
  navbarHeight.value = px2rpx(e.height!)
}

const styles = computed(() => ({
  paddingTop: `${navbarHeight.value}rpx`
}))

const { onShow } = useComponentLifecycle()
const analyticsPageTrackingStore = useAnalyticsPageTrackingStore()
onShow(() => {
  analyticsPageTrackingStore.routerTracker.track({
    urlPath: '/Me',
    title: 'Me'
  })
})

const appStore = useAppStore()

const router = useRouter()

function handleToNotification() {
  router.push('/pages/notification/index')
}
const toast = useToast()
function handleProfileSave(_payload: { nickname: string, avatarFilePath?: string }) {
  api_update({
    username: _payload.nickname,
    icon: _payload.avatarFilePath
  }).then(() => {
    toast.success({ msg: $t('common.saveSuccess'), duration: 1500, direction: 'vertical' })
    userStore.getUserInfo()
  }).catch(() => {
  })
}
</script>

<template>
  <view class="home-me" :style="styles">
    <UserInfo @save="handleProfileSave" />
    <PromptBanner v-if="userStore.isLogin" />
    <view style="margin-bottom: 32rpx; border-top: 2rpx solid var(--v-border-50); transition: border-top-color 0.3s" />
    <Menu />
    <Navbar :search="false" @load="onNavbarLoad">
      <text class="text-body-1b">
        {{ $t('my.me') }}
      </text>
      <template #extra>
        <SvgIcon
          icon="BellNotification"
          size="48"
          :color="appStore.semanticColor.icon['950']"
          @click="handleToNotification"
        />
      </template>
    </Navbar>
  </view>
</template>

<style scoped lang="scss">
.home-me {
  padding-bottom: var(--tabbar-height);
}
</style>
