<script setup lang="ts">
import { SkeletonText } from '@/components/Skeleton'

const SKELETON_CARD_COUNT = 3
</script>

<template>
  <view class="trade-order-list-skeleton">
    <view v-for="item in SKELETON_CARD_COUNT" :key="item" class="trade-order-list-skeleton__card">
      <view class="trade-order-list-skeleton__header">
        <SkeletonText class="w-144rpx" font="text-body-3b" />
        <SkeletonText class="w-96rpx" font="text-caption-1" />
      </view>
      <view class="trade-order-list-skeleton__meta">
        <SkeletonText class="w-72rpx" font="text-caption-1" />
        <SkeletonText class="w-72rpx" font="text-caption-1" />
        <SkeletonText class="w-200rpx" font="text-caption-1" />
      </view>
      <view v-for="row in 3" :key="row" class="trade-order-list-skeleton__grid">
        <view v-for="column in 3" :key="column" class="trade-order-list-skeleton__field">
          <SkeletonText class="w-80rpx" font="text-caption-2" />
          <SkeletonText class="w-120rpx" font="text-caption-1" />
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped lang="less">
.trade-order-list-skeleton__card {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  padding: 16rpx 32rpx;
  border-bottom: 2rpx solid var(--v-border-200);
}

.trade-order-list-skeleton__header,
.trade-order-list-skeleton__meta {
  display: flex;
  align-items: center;
}

.trade-order-list-skeleton__header {
  justify-content: space-between;
}

.trade-order-list-skeleton__meta {
  gap: 16rpx;
}

.trade-order-list-skeleton__grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 24rpx;
}

.trade-order-list-skeleton__field {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  overflow: hidden;
}
</style>
