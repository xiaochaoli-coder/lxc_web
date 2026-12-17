<script setup lang="ts">
import Skeleton from '@/components/Skeleton'
</script>

<template>
  <view class="token-option">
    <view class="flex flex-items-center gap-12rpx">
      <Skeleton.Circle size="64" />
      <view>
        <Skeleton.Text class="w-200rpx" font="text-body-3b" />
        <Skeleton.Text class="w-240rpx" font="text-caption-1" />
      </view>
    </view>
    <view class="flex flex-col flex-items-end">
      <Skeleton.Text class="w-200rpx" font="text-body-3b" />
      <Skeleton.Text class="w-120rpx" font="text-caption-1" />
    </view>
  </view>
</template>

<style scoped lang="less">
.token-option {
  padding: 16rpx 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 32rpx;
  overflow: hidden;
}
</style>
