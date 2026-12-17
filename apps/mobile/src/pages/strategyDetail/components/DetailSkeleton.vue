<script setup lang="ts">
import { SkeletonText } from '@/components/Skeleton'
</script>

<template>
  <view class="detail-skeleton">
    <SkeletonText class="w-480rpx" font="text-body-2b" />
    <SkeletonText class="mt-20rpx" font="text-body-3" />
    <view v-for="index in 4" :key="index" class="mt-32rpx p-32rpx b-1 b-solid border-border-200">
      <SkeletonText class="w-180rpx" font="text-body-3b" />
      <view class="mt-24rpx h-320rpx bg-bg-50" />
    </view>
  </view>
</template>

<style scoped lang="less">
.detail-skeleton {
  padding: 32rpx;
}
</style>
