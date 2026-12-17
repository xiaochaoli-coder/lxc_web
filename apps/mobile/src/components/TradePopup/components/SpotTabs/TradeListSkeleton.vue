<script setup lang="ts">
import { SkeletonCircle, SkeletonText } from '@/components/Skeleton'
</script>

<template>
  <view class="trade-list-skeleton">
    <view v-for="item in 2" :key="item" class="trade-list-skeleton__item">
      <view class="flex flex-items-center gap-16rpx">
        <SkeletonCircle size="40rpx" />
        <SkeletonText class="w-120rpx" font="text-body-3b" />
      </view>
      <view class="mt-24rpx flex gap-16rpx">
        <SkeletonText class="w-72rpx" font="text-caption-1" />
        <SkeletonText class="w-72rpx" font="text-caption-1" />
        <SkeletonText class="w-200rpx" font="text-caption-1" />
      </view>
      <view class="trade-list-skeleton__grid mt-32rpx">
        <SkeletonText v-for="column in 3" :key="column" class="w-160rpx" font="text-caption-1" />
      </view>
      <view class="trade-list-skeleton__grid mt-12rpx">
        <SkeletonText v-for="column in 3" :key="column" class="w-160rpx" font="text-body-3" />
      </view>
    </view>
  </view>
</template>

<style scoped lang="less">
.trade-list-skeleton__item {
  padding: 24rpx 0 32rpx;
  border-bottom: 1rpx solid var(--v-border-200);
}

.trade-list-skeleton__grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 24rpx;
}
</style>
