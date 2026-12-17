<script setup lang="ts">
import { UserRole } from '@valulu/enums'
import { useVipMessageHook } from '@/hooks/useCustomMessage'
import UpgradeVIPTip from '@/pages/home/components/Alerts/UpgradeVIPTip.vue'
import { useAnalyticsPageTrackingStore } from '@/stores/analyticsPageTracking'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { $t } from '@/utils/index'

definePage({
  layout: false
})

const appStore = useAppStore()

const monitors = [
  { title: $t('monitor.aiAlertMonitoring'), path: '/pages/alertSettings/AIAlertMonitoring' },
  { title: $t('monitor.aiOpportunityMonitoring'), path: '/pages/alertSettings/AIOpportunityMonitoring' },
  { title: $t('monitor.aiRiskMonitoring'), path: '/pages/alertSettings/AIRiskMonitoring' },
  { title: $t('monitor.priceTracking'), path: '/pages/alertSettings/priceTracking' },
  { title: $t('monitor.fundTracking'), path: '/pages/alertSettings/fundTracking' },
  { title: $t('monitor.transactionVolumeTracking'), path: '/pages/alertSettings/transactionVolumeTracking' },
  { title: $t('monitor.largeTokenTransfer'), path: '/pages/alertSettings/tokenLargeTransfer' },
  { title: $t('monitor.largeAddressTransfer'), path: '/pages/alertSettings/addressLargeTransfer' }
]

const router = useRouter()

const userStore = useUserStore()

function handleClick(path: string) {
  if (userStore.userRole === UserRole.REGULAR) {
    const VIPMessageHook = useVipMessageHook()
    VIPMessageHook.confirm({
      confirmButtonText: $t('common.goUpgrade'),
      cancelButtonText: $t('common.cancel'),
      zIndex: 1000
    })
      .then(() => {
        router.push('/pages/vip/index')
      })
  } else {
    router.push(path)
  }
}

const analyticsPageTrackingStore = useAnalyticsPageTrackingStore()
onShow(() => {
  analyticsPageTrackingStore.routerTracker.track({
    urlPath: '/Me/AlertSettings',
    title: 'AlertSettings'
  })
})
</script>

<template>
  <uni-layout name="default" :refresh="false">
    <template #title>
      {{ $t('my.alertSettings') }}
    </template>

    <UpgradeVIPTip v-if="userStore.userRole === UserRole.REGULAR" class="mt-32rpx mx-32rpx" :tip="$t('vip.customTrackingVIPTip')" />

    <view class="py-32rpx">
      <view v-for="alert in monitors" :key="alert.title" class="h-104rpx px-32rpx flex items-center justify-between" @click="handleClick(alert.path)">
        <view class="text-caption-1b color-text-950">
          {{ alert.title }}
        </view>
        <v-svg-icon
          icon="TaillessLineArrowRight1"
          size="32rpx"
          :color="userStore.userRole === UserRole.REGULAR ? appStore.semanticColor.icon['500'] : appStore.semanticColor.icon['950']"
        />
      </view>
    </view>
  </uni-layout>
</template>

<style lang="scss" scoped></style>
