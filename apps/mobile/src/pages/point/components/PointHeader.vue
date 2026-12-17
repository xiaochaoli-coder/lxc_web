<script setup lang="ts">
import { api_pointAccountInfo } from '@valulu/api/point'
import { useRequest } from 'alova/client'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'

const emit = defineEmits<{
  openFlow: []
  openRules: []
  openShop: []
}>()

const appStore = useAppStore()

const { loading, data, send } = useRequest(api_pointAccountInfo, {
  initialData: () => null
})

defineExpose({
  reload: send
})
</script>

<template>
  <view class="point-header">
    <view class="point-header__main">
      <view class="point-header__balance">
        <text v-if="loading && !data" class="text-headline-4 color-text-950">
          --
        </text>
        <text v-else class="text-headline-4 color-text-950">
          {{ data?.balance ?? '--' }}
        </text>
        <text class="mt-8rpx text-caption-1 color-text-brand-1" @click="emit('openFlow')">
          {{ $t('points.flowDetailLink') }}
        </text>
        <wd-button
          class="point-header__shop-btn mt-24rpx"
          type="primary"
          size="small"
          @click="emit('openShop')"
        >
          {{ $t('points.shopTitle') }}
        </wd-button>
      </view>
      <image
        class="point-header__mascot"
        src="/static/images/points/valulu.png"
        mode="aspectFit"
      />
    </view>
    <view class="point-header__rules-tab" @click="emit('openRules')">
      <text class="point-header__rules-text text-caption-1 color-text-brand-1">
        {{ $t('points.pointsRulesLink') }}
      </text>
    </view>
  </view>
</template>

<style scoped lang="less">
.point-header {
  position: relative;
  padding: 32rpx 32rpx 16rpx;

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

  &__shop-btn {
    align-self: flex-start;
    min-width: 200rpx;
  }

  &__mascot {
    width: 360rpx;
    height: 240rpx;
    flex-shrink: 0;
    margin-right: 8rpx;
  }

  &__rules-tab {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    right: -4rpx;
    padding: 8rpx 12rpx;
    background: var(--v-overlay-brand-1);
    writing-mode: vertical-rl;
  }

  &__rules-text {
    letter-spacing: 4rpx;
  }
}
</style>
