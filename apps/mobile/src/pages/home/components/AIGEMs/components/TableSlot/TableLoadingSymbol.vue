<script setup lang="ts">
import Skeleton from '@/components/Skeleton'

interface Props {
  showMarketCap?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  showMarketCap: true
})
</script>

<template>
  <view class="flex flex-items-center gap-16rpx">
    <Skeleton.Circle size="64" />
    <view class="w-120rpx">
      <Skeleton.Text font="text-body-3b" />
      <Skeleton.Text v-if="props.showMarketCap" class="mt-8rpx" font="text-caption-2" />
    </view>
  </view>
</template>

<style scoped lang="less">

</style>
