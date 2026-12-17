<script setup lang="ts">
import { api_getDayChooseHistory, api_setCoinContinuedConfigs } from '@valulu/api/analysis'
import { useRequest } from 'alova/client'
import CoinImage from '@/components/CoinImage'
import Empty from '@/components/Empty'
import { SkeletonCircle, SkeletonText } from '@/components/Skeleton'
import { useComponentLifecycle } from '@/hooks/useLifecycle'
import { UpgradeVIPTip } from '@/pages/token/components/SettingPopup'
import { useTrackingStore } from '@/stores/tracking'
import { $t } from '@/utils'
import TrackingAddConfirm from './components/TrackingAddConfirm.vue'

const trackingStore = useTrackingStore()

const trackingData = ref<Array<any>>([])
const trackingRest = ref(0)
const historyData = ref<Array<any>>([])

const rect = computed(() => trackingData.value.filter(v => {
  if (trackingStore.isTracking(v.vsTokenId)) {
    return true
  } else {
    return v.dayStatus
  }
}).length)

watch(() => trackingStore.data, value => {
  trackingData.value = JSON.parse(JSON.stringify(value))
})

const {
  loading: historyLoading,
  send: historySend
} = useRequest(() => api_getDayChooseHistory({
  page: 1,
  pageSize: 50
}), {
  immediate: false,
  initialData: () => []
}).onSuccess(res => {
  historyData.value = res.data?.list || []
})

const { send, abort } = useRequest(() => api_setCoinContinuedConfigs(trackingData.value.map(v => ({
  vsTokenId: v.vsTokenId,
  tracking: v.tracking,
  dayStatus: v.dayStatus,
  dayTracking: trackingStore.isTracking(v.vsTokenId) || Boolean(v.dayStatus)
}))), {
  immediate: false
})

const { onShow, onHide } = useComponentLifecycle()

onShow(async () => {
  await trackingStore.refresh()
  trackingData.value = JSON.parse(JSON.stringify(trackingStore.data))
  trackingRest.value = trackingData.value.length
  await historySend()
})

onHide(syncTrackingData)
onUnmounted(syncTrackingData)

function syncTrackingData() {
  abort()
  send()
  trackingData.value = []
  trackingRest.value = 0
  historyData.value = []
}

const trackingAddConfirmRef = useTemplateRef<InstanceType<typeof TrackingAddConfirm>>('trackingAddConfirm')

function handleAdd(data: any) {
  trackingAddConfirmRef.value?.open(data)
}

function onAdd(data: any) {
  trackingData.value.push({
    vsTokenId: data.vsTokenId,
    symbol: data.symbol,
    icon: data.icon,
    dayTracking: true,
    tracking: false,
    dayStatus: true
  })
  send()
}
</script>

<template>
  <view class="tracking-manager">
    <UpgradeVIPTip :rest="3 - rect" />
    <view class="mt-32rpx text-body-3b color-text-950">
      {{ $t('common.tracking') }}
    </view>
    <scroll-view :scroll-y="true" class="mt-32rpx h-208rpx">
      <template v-if="trackingStore.loading">
        <view v-for="item in 3" :key="item" class="tracking-item">
          <view class="flex-1 flex flex-items-center gap-16rpx">
            <SkeletonCircle size="40" />
            <SkeletonText class="w-100rpx" font="text-body-3b" />
          </view>
          <view class="flex flex-items-center gap-16rpx">
            <SkeletonText class="w-200rpx" font="text-caption-1b" />
            <SkeletonText class="w-200rpx" font="text-caption-1b" />
          </view>
        </view>
      </template>
      <template v-else-if="trackingData.length">
        <view v-for="item in trackingData" :key="item.vsTokenId" class="tracking-item">
          <view class="flex-1 flex flex-items-center gap-16rpx">
            <CoinImage :src="item.icon" size="40" />
            <view class="text-body-3b color-text-950">
              {{ item.symbol }}
            </view>
          </view>
          <view class="flex-1 flex flex-row-reverse flex-items-center gap-16rpx">
            <wd-switch v-model="item.dayStatus" size="medium" @change="() => { item.tracking = false }" />
            <view class="text-caption-1b color-text-950">
              {{ $t('common.todaySTracking') }}
            </view>
          </view>
          <view class="flex-1 flex flex-row-reverse flex-items-center gap-16rpx">
            <wd-switch v-model="item.tracking" :disabled="!item.dayStatus" size="medium" />
            <view class="text-caption-1b color-text-950">
              {{ $t('common.ongoingTracking') }}
            </view>
          </view>
        </view>
      </template>
      <template v-else>
        <Empty img-width="220rpx">
          <template #tip>
            <view />
          </template>
        </Empty>
      </template>
    </scroll-view>
    <view class="mt-32rpx text-body-3b color-text-950">
      {{ $t('common.trackingRecord') }}
    </view>
    <scroll-view :scroll-y="true" class="mt-32rpx flex-1 overflow-hidden">
      <template v-if="historyLoading">
        <div v-for="item in 3" :key="item" class="history-item">
          <div class="flex-1 flex flex-items-center gap-16rpx">
            <SkeletonCircle size="40" />
            <SkeletonText class="w-160rpx" font="text-body-3b" />
          </div>
          <SkeletonText class="w-160rpx" font="text-body-1b" />
        </div>
      </template>
      <template v-else-if="historyData.length">
        <view v-for="item in historyData" :key="item.vsTokenId" class="history-item">
          <view class="flex-1 flex flex-items-center gap-16rpx">
            <CoinImage :src="item.icon" size="40" />
            <view class="text-body-3b color-text-950">
              {{ item.symbol }}
            </view>
          </view>
          <wd-button
            class="w-160rpx"
            :disabled="trackingData.length > 2 || Boolean(trackingData.find(v => v.vsTokenId === item.vsTokenId))"
            type="primary"
            variant="plain"
            size="small"
            @click="handleAdd(item)"
          >
            {{ Boolean(trackingData.find(v => v.vsTokenId === item.vsTokenId)) ? $t('common.tracking') : $t('common.AddToTracking') }}
          </wd-button>
        </view>
      </template>
      <template v-else>
        <Empty class="pb-[var(--tabbar-height)]" />
      </template>
    </scroll-view>
    <TrackingAddConfirm ref="trackingAddConfirm" @success="onAdd" />
  </view>
</template>

<style scoped lang="less">
.tracking-manager {
  position: fixed;
  top: calc(128rpx + var(--status-bar-height));
  right: 32rpx;
  bottom: 0;
  left: 32rpx;
  display: flex;
  flex-direction: column;

  .tracking-item,
  .history-item {
    margin-top: 32rpx;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16rpx;
    overflow: hidden;

    &:first-child {
      margin-top: 0;
    }
  }
}
</style>
