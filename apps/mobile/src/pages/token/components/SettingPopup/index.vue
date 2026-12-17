<script lang="tsx" setup>
import {
  api_getCoinContinuedConfig,
  api_setCoinContinuedConfig
} from '@valulu/api/analysis'
import { useRequest } from 'alova/client'
import CoinImage from '@/components/CoinImage/index'
import Popup from '@/components/Popup/index'
import { useAppStore } from '@/stores/app'
import { useTrackingStore } from '@/stores/tracking'
import { $t } from '@/utils'
import UpgradeVIPTip from './UpgradeVIPTip.vue'

interface SettingData {
  vsTokenId: string
  symbol?: string
  icon?: string
}

const visible = ref(false)
const tokenInfo = ref<SettingData | null>(null)

const { loading, data, send } = useRequest(() => api_getCoinContinuedConfig({
  vsTokenId: tokenInfo.value?.vsTokenId
}), {
  immediate: false,
  initialData: () => ({})
})

function open(data?: SettingData) {
  visible.value = true
  tokenInfo.value = data || null
  if (!data) return
  send()
}

function close() {
  visible.value = false
  setTimeout(() => {
    tokenInfo.value = null
    data.value = {}
  }, 300)
}

const trackingStore = useTrackingStore()
const confirmLoading = ref(false)
const toast = useToast()

async function handleConfirm() {
  try {
    if (!tokenInfo.value) return
    confirmLoading.value = true
    await api_setCoinContinuedConfig({
      ...data.value,
      vsTokenId: tokenInfo.value?.vsTokenId,
      dayTracking: trackingStore.isTracking(tokenInfo.value.vsTokenId) || Boolean(data.value.dayStatus)
    })
    close()
    toast.success({ msg: $t('common.saveSuccess') })
    await trackingStore.refresh()
  } catch (err) {
    console.error(err)
  } finally {
    confirmLoading.value = false
  }
}

const appStore = useAppStore()

defineExpose({
  open,
  close
})
</script>

<template>
  <Popup v-model="visible" :title="$t('common.settings')">
    <view class="setting-popup">
      <view class="px-32rpx ">
        <UpgradeVIPTip @route="close" />
        <template v-if="tokenInfo">
          <view class="mt-32rpx flex flex-items-center gap-16rpx">
            <CoinImage :src="tokenInfo.icon" size="40" />
            <view class="text-body-3 color-text-950">
              {{ tokenInfo.symbol }}
            </view>
          </view>
          <view class="mt-32rpx flex flex-items-center flex-justify-between gap-16rpx">
            <view class="text-caption-1b color-text-950">
              {{ $t('common.todaySTracking') }}
            </view>
            <view class="flex flex-items-center gap-16rpx max-w-560rpx">
              <view v-show="data.dayStatus" class="text-caption-2 color-text-400">
                {{ $t('common.todaySTrackingTip') }}
              </view>
              <wd-switch v-model="data.dayStatus" :loading="loading" size="medium" class="flex-shrink-0" @change="data.tracking = false" />
            </view>
          </view>
          <view class="mt-32rpx flex flex-items-center flex-justify-between gap-16rpx">
            <view class="text-caption-1b color-text-950">
              {{ $t('common.ongoingTracking') }}
            </view>
            <view class="flex flex-items-center gap-16rpx max-w-560rpx">
              <view v-show="data.tracking" class="text-caption-2 color-text-400">
                {{ $t('common.ongoingTrackingTip') }}
              </view>
              <wd-switch v-model="data.tracking" :loading="loading" size="medium" class="flex-shrink-0" :disabled="!data.dayStatus" />
            </view>
          </view>
          <view v-show="data.dayStatus" class="mt-32rpx text-right text-caption-2 color-state-error-500">
            {{ $t('common.trackingNote') }}
          </view>
        </template>
        <view v-else class="my-32rpx flex flex-items-center flex-justify-center">
          <image src="/static/images/common/no-permission.png" class="w-400rpx" mode="widthFix" />
        </view>
      </view>
      <template v-if="tokenInfo">
        <wd-divider :color="appStore.semanticColor.border['200']" />
        <view class="footer">
          <wd-button
            class="flex-1"
            variant="plain"
            size="large"
            type="info"
            @click="close"
          >
            {{ $t('common.cancel') }}
          </wd-button>
          <wd-button
            :loading="confirmLoading || loading"
            class="flex-1"
            size="large"
            @click="handleConfirm"
          >
            {{ $t('common.confirm') }}
          </wd-button>
        </view>
      </template>
    </view>
  </Popup>
</template>

<style lang="less" scoped>
.setting-popup {
  .footer {
    padding: 0 32rpx 48rpx;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 32rpx;
  }
}
</style>
