<script setup lang="ts">
import { SkeletonCircle, SkeletonParagraph, SkeletonText } from '@/components/Skeleton'

defineOptions({ name: 'CardLoading' })

withDefaults(defineProps<Props>(), {
  count: 3
})

interface Props {
  count?: number
}
</script>

<template>
  <view class="card-loading flex flex-col gap-32rpx">
    <view
      v-for="item in count"
      :key="item"
      class="card-loading-item p-16rpx"
    >
      <view class="flex items-center justify-between mb-36rpx">
        <view class="flex items-center gap-24rpx">
          <SkeletonCircle size="64" />
          <view class="flex flex-col gap-16rpx">
            <SkeletonText class="w-100rpx" font="text-body-3b" />
            <SkeletonText class="w-64rpx" font="text-caption-3" />
          </view>
        </view>
        <view class="flex flex-col items-end gap-16rpx">
          <SkeletonText class="w-120rpx" font="text-caption-1b" />
          <SkeletonText class="w-80rpx" font="text-caption-2" />
        </view>
      </view>
      <view class="flex items-center justify-between gap-12rpx mb-24rpx">
        <view
          v-for="col in 3"
          :key="col"
          class="card-loading-content-item flex flex-1 flex-col items-center gap-16rpx p-16rpx"
        >
          <SkeletonText class="w-80rpx" font="text-caption-1b" />
          <SkeletonText class="w-96rpx" font="text-body-3b" />
        </view>
      </view>
      <view class="card-loading-footer p-16rpx">
        <SkeletonParagraph font="text-caption-1" row="2" />
      </view>
    </view>
  </view>
</template>

<style scoped lang="less">
.card-loading-item {
  border: 1px solid var(--v-border-100);
  background-color: var(--v-bg-000);
}

.card-loading-content-item,
.card-loading-footer {
  background-color: var(--v-bg-50);
}
</style>
