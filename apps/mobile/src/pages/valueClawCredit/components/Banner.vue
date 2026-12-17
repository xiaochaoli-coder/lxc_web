<script setup lang="ts">
import { api_valueClawCreditBalance } from '@valulu/api/valueClaw'
import { useRequest } from 'alova/client'
import { useUserStore } from '@/stores/user'
import { $b } from '@/utils'

const userStore = useUserStore()

const { data: balanceInfo } = useRequest(api_valueClawCreditBalance, {
  immediate: true,
  middleware: (context, next) => {
    if (!userStore.isLogin) return
    next()
  }
})
</script>

<template>
  <view class="value-claw-banner">
    <text class="value-claw-banner__title text-body-2b color-text-950">
      {{ $t('valueClawCredit.bannerTitle') }}
    </text>
    <text class="value-claw-banner__description text-caption-1 color-text-950">
      {{ $t('valueClawCredit.bannerDescription') }}
    </text>
    <view class="value-claw-banner__balance">
      <text class="value-claw-banner__balance-label text-caption-1 color-text-600">
        {{ $t('valueClawCredit.currentAvailableToken') }}
      </text>
      <view class="value-claw-banner__balance-value">
        <text class="value-claw-banner__balance-number text-body-3b color-text-brand-1">
          {{ balanceInfo?.totalBalance != null ? $b(balanceInfo.totalBalance).toFormat() : '--' }}
        </text>
        <text class="value-claw-banner__balance-unit text-caption-1 color-text-950">
          tokens
        </text>
      </view>
    </view>
  </view>
</template>

<style scoped lang="less">
.value-claw-banner {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  padding: 32rpx 32rpx 0;

  &__description {
    line-height: 40rpx;
  }

  &__balance {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 16rpx;
    padding: 16rpx 32rpx;
    border: 1rpx solid var(--v-border-200);
    background-color: var(--v-bg-000);
  }

  &__balance-value {
    display: flex;
    align-items: flex-end;
    gap: 8rpx;
  }

  &__balance-unit {
    padding-bottom: 4rpx;
  }
}
</style>
