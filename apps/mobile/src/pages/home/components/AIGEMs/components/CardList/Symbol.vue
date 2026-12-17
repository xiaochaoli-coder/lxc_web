<script setup lang="ts">
import dayjs from 'dayjs'
import CoinImage from '@/components/CoinImage'
import { useAppStore } from '@/stores/app'

interface Props {
  data: any
}
const props = defineProps<Props>()
const appStore = useAppStore()
const pushTime = inject<Ref<string>>('pushTime')
const alphaStyle = computed(() => {
  return {
    color: appStore.semanticColor.state.yellow['500'],
    backgroundColor: appStore.semanticColor.alpha.yellow
  }
})
const isUp = computed(() => {
  if (pushTime?.value !== props.data.updateTime) return false
  const diffInMinutes = dayjs(pushTime?.value).diff(dayjs(), 'day')
  if (diffInMinutes <= 1) {
    return true
  } else {
    return false
  }
})
</script>

<template>
  <view class="symbol-wrapper flex items-center gap-24rpx">
    <CoinImage :src="data.icon" size="80" />
    <view class="flex flex-col gap-8rpx">
      <view class="text-body-3b flex items-center gap-8rpx" :class="[data.fomoEscalation && 'color-state-warning-500', isUp && 'color-text-brand-1']">
        {{ data.symbol || '--' }}
      </view>
      <view class="flex items-center gap-16rpx">
        <image v-if="data.fomo" class="w-32rpx h-32rpx" src="/static/images/common/fomo.png" />
        <view v-if="data.alpha" class="alpha text-caption-3 px-8rpx py-4rpx" :style="alphaStyle">
          Alpha
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped lang="less">
</style>
