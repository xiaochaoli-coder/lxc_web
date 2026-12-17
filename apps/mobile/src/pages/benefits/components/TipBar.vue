<script lang="ts" setup>
import { useAppStore } from '@/stores/app'

defineProps<{
  text: string
}>()
const appStore = useAppStore()
</script>

<template>
  <view class="tip-bar flex items-start gap-8rpx px-24rpx py-16rpx w-full">
    <v-svg-icon icon="Tips" size="32rpx" :color="appStore.semanticColor.icon['brand-1']" class="shrink-0" />
    <text class="text-caption-2 color-text-600">
      {{ text }}
    </text>
  </view>
</template>

<style scoped lang="less">
.tip-bar {
  background: var(--v-border-50);
}
</style>
