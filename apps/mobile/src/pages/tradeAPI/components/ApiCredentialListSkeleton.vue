<script setup lang="ts">
import { SkeletonCircle, SkeletonText } from '@/components/Skeleton'

const SKELETON_CARD_COUNT = 3
</script>

<template>
  <view class="api-credential-list-skeleton">
    <view
      v-for="item in SKELETON_CARD_COUNT"
      :key="item"
      class="api-credential-list-skeleton__card"
    >
      <view class="api-credential-list-skeleton__header">
        <SkeletonCircle size="48rpx" />
        <SkeletonText class="w-120rpx" font="text-body-3b" />
        <SkeletonText class="w-96rpx" font="text-caption-1" />
      </view>

      <view class="api-credential-list-skeleton__details">
        <view v-for="row in 4" :key="row" class="api-credential-list-skeleton__row">
          <SkeletonText class="w-112rpx" font="text-caption-1" />
          <SkeletonText :class="row === 2 ? 'w-200rpx' : 'w-160rpx'" font="text-caption-1" />
        </view>
      </view>

      <view class="api-credential-list-skeleton__footer">
        <view class="api-credential-list-skeleton__default">
          <SkeletonCircle size="40rpx" />
          <SkeletonText class="w-120rpx" font="text-caption-1" />
        </view>
        <view class="api-credential-list-skeleton__actions">
          <SkeletonText class="w-40rpx" font="text-body-3" />
          <SkeletonText class="w-40rpx" font="text-body-3" />
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped lang="less">
.api-credential-list-skeleton {
  &__card {
    display: flex;
    flex-direction: column;
    gap: 32rpx;
    padding: 32rpx;
    border-bottom: 2rpx solid var(--v-border-200);
  }

  &__header,
  &__footer,
  &__row,
  &__default,
  &__actions {
    display: flex;
    align-items: center;
  }

  &__header,
  &__default,
  &__actions {
    gap: 16rpx;
  }

  &__footer,
  &__row {
    justify-content: space-between;
  }

  &__details {
    display: flex;
    flex-direction: column;
    gap: 16rpx;
  }
}
</style>
