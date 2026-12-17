<script setup lang="ts">
import CoinImage from '@/components/CoinImage/index'
import { $b, textEllipsis } from '@/utils'

interface Props {
  data: any
  showMarketCap?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  showMarketCap: true
})
</script>

<template>
  <view class="flex flex-items-center gap-16rpx">
    <CoinImage :src="props.data.icon" :alpha="props.data.observe" size="64" />
    <view>
      <view class="text-body-3b color-text-950">
        {{ textEllipsis(props.data.symbol, 5) }}
      </view>
      <view v-if="props.showMarketCap" class="mt-8rpx text-caption-2 color-text-500">
        {{ $b(props.data.marketCap).toFormatKMB() }}
      </view>
    </view>
  </view>
</template>

<style scoped lang="less">

</style>
