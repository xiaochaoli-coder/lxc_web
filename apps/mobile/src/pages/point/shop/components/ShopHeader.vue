<script setup lang="ts">
import { $t } from '@/utils'

interface Props {
  balance: number
  loading: boolean
}

defineProps<Props>()

const emit = defineEmits<{
  earnPoints: []
  openRules: []
}>()
</script>

<template>
  <view class="shop-header">
    <view class="shop-header__main">
      <view class="shop-header__balance">
        <text v-if="loading" class="text-headline-4 color-text-950 mb-8rpx">
          --
        </text>
        <text v-else class="text-headline-4 color-text-950 mb-8rpx">
          {{ balance }}
        </text>
        <text class="text-caption-1 color-text-950 mb-8rpx">
          {{ $t('points.myPoints') }}
        </text>
        <wd-button
          class="shop-header__earn-btn mt-24rpx"
          type="primary"
          size="small"
          @click="emit('earnPoints')"
        >
          {{ $t('points.pointQuickTitle') }}
        </wd-button>
      </view>
      <image
        class="shop-header__mascot"
        src="/static/images/points/valulu.png"
        mode="aspectFit"
      />
    </view>
    <view class="shop-header__rules-tab" @click="emit('openRules')">
      <text class="shop-header__rules-text text-caption-1 color-text-brand-1">
        {{ $t('points.shopRules') }}
      </text>
    </view>
  </view>
</template>

<style scoped lang="less">
.shop-header {
  position: relative;
  padding: 32rpx 32rpx 24rpx;

  &__main {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
  }

  &__balance {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  &__earn-btn {
    align-self: flex-start;
    min-width: 200rpx;
  }

  &__mascot {
    width: 360rpx;
    height: 240rpx;
    flex-shrink: 0;
    margin-right: 16rpx;
  }

  &__rules-tab {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    right: 0;
    padding: 8rpx 12rpx;
    background: var(--v-overlay-brand-1);
    writing-mode: vertical-rl;
    white-space: nowrap;
  }

  &__rules-text {
    letter-spacing: 4rpx;
  }
}
</style>
