<script setup lang="ts">
import { $t } from '@/utils'
</script>

<template>
  <view class="record-list-footer">
    <view class="record-list-footer__line" />
    <text class="record-list-footer__text text-caption-2 color-text-300">
      {{ $t('common.noMore') }}
    </text>
    <view class="record-list-footer__line" />
  </view>
</template>

<style scoped lang="less">
.record-list-footer {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 32rpx 0 16rpx;

  &__line {
    flex: 1;
    height: 1rpx;
    background: var(--v-border-200);
  }

  &__text {
    flex-shrink: 0;
    white-space: nowrap;
  }
}
</style>
