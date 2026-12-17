<script setup lang="ts">
import CoinImage from '@/components/CoinImage/index'
import { $b } from '@/utils'

interface Props {
  data: {
    icon: string
    marketCap: string
    price: string
    percentChange24h: string
    [key: string]: any
  }
  symbolKey?: string
}

const props = withDefaults(defineProps<Props>(), {
  symbolKey: 'symbol'
})
</script>

<template>
  <view class="token-option">
    <view class="flex flex-items-center gap-16rpx overflow-hidden">
      <CoinImage :src="props.data.icon" size="64" />
      <view class="flex-1 overflow-hidden">
        <view class="max-w-360rpx color-text-950 text-body-3b overflow-hidden text-nowrap text-ellipsis">
          {{ props.data[props.symbolKey] }}
        </view>
        <view class="coin-name color-text-500 text-caption-1">
          {{ props.data.name }}
        </view>
      </view>
    </view>
    <view class="flex-shrink-0 text-right">
      <view class="color-text-950 text-body-3b">
        ${{ props.data.price ? $b(props.data.price).toPrice() : '--' }}
      </view>
      <view class="text-caption-1 color-text-500">
        {{ props.data.marketCap ? $b(props.data.marketCap).toFormatKMB() : '--' }}
      </view>
    </view>
  </view>
</template>

<style scoped lang="less">
@import '@/styles/mixin.less';

.token-option {
  padding: 16rpx 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 32rpx;
  overflow: hidden;
  cursor: pointer;

  .coin-name {
    .text-overflow-ellipsis();
  }
}
</style>
