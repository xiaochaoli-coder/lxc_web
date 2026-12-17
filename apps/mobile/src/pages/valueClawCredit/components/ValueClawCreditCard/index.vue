<script setup lang="ts">
import type { ValueClawCreditCardProps } from './types'
import { useAppStore } from '@/stores/app'
import { $b, $t } from '@/utils'

const props = withDefaults(defineProps<ValueClawCreditCardProps>(), {
  active: false,
  popular: false
})

const appStore = useAppStore()

const CHAT_ROUND_DIVISOR = 13
const ANALYSIS_COUNT_DIVISOR = 65

const chatRound = computed(() => Math.round(props.product.creditCount / CHAT_ROUND_DIVISOR))
const analysisCount = computed(() => Math.round(props.product.creditCount / ANALYSIS_COUNT_DIVISOR))

const discount = computed(() => {
  const price = $b(props.product.price)
  const payPrice = $b(props.product.payPrice)
  if (price.isZero() || price.lte(payPrice)) return ''
  const percent = price.minus(payPrice).dividedBy(price).multipliedBy(100).toNumber()
  return `${Math.floor(percent)}% OFF`
})
</script>

<template>
  <view
    class="value-claw-credit-card"
    :class="{ 'value-claw-credit-card--active': active }"
  >
    <view class="value-claw-credit-card__header">
      <view class="value-claw-credit-card__token">
        <text class="value-claw-credit-card__token-value">
          {{ $b(product.creditCount).toFormatKMB({ decimalPlaces: 0 }) }}
        </text>
        <text class="value-claw-credit-card__token-unit">
          Token
        </text>
      </view>
      <view v-if="popular" class="value-claw-credit-card__hot-icon flex items-center justify-center">
        <v-svg-icon icon="Like" size="32rpx" :color="appStore.semanticColor.icon['static-0']" />
        <text class="ml-4rpx text-caption-3 color-text-static-0">
          {{ $t('vip.mostPopular') }}
        </text>
      </view>
    </view>

    <view class="value-claw-credit-card__price-row">
      <view class="value-claw-credit-card__price-wrap">
        <text class="value-claw-credit-card__price">
          {{ product.payPrice }}
        </text>
        <text class="value-claw-credit-card__price-unit">
          U
        </text>
      </view>
      <view v-if="discount" class="value-claw-credit-card__discount">
        <text class="value-claw-credit-card__discount-text">
          {{ $t('openApi.limitedTimeOffer') }}
        </text>
        <view class="value-claw-credit-card__discount-badge">
          {{ discount }}
        </view>
      </view>
    </view>

    <view class="value-claw-credit-card__stats">
      <view class="value-claw-credit-card__stat">
        <text class="value-claw-credit-card__stat-label">
          {{ $t('valueClawCredit.estimatedChatLabelMobile') }}
        </text>
        <text class="value-claw-credit-card__stat-value">
          {{ $t('valueClawCredit.chatRoundMobile', { round: chatRound }) }}
        </text>
      </view>
      <view class="value-claw-credit-card__stat">
        <text class="value-claw-credit-card__stat-label">
          {{ $t('valueClawCredit.estimatedAnalysisLabelMobile') }}
        </text>
        <text class="value-claw-credit-card__stat-value">
          {{ $t('valueClawCredit.analysisCountMobile', { count: analysisCount }) }}
        </text>
      </view>
      <view class="value-claw-credit-card__stat">
        <text class="value-claw-credit-card__stat-label">
          {{ $t('valueClawCredit.expireTipsMobile') }}
        </text>
        <text class="value-claw-credit-card__stat-value">
          {{ $t('valueClawCredit.expireDaysMobile', { days: product.duration }) }}
        </text>
      </view>
    </view>
  </view>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

.value-claw-credit-card {
  position: relative;
  border: 1rpx solid var(--v-border-200);
  background-color: var(--v-bg-000);
  overflow: hidden;
  padding: 24rpx 32rpx 32rpx 32rpx;

  &--active {
    border-color: var(--v-border-brand-1);
    background-color: var(--v-bg-brand-1-light);
  }

  &__header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 16rpx;
  }

  &__token {
    display: flex;
    align-items: flex-end;
    gap: 8rpx;
    min-width: 0;
  }

  &__token-value {
    .text-body-2b();
    color: var(--v-text-950);
  }

  &__token-unit {
    .text-caption-1();
    color: var(--v-text-950);
    padding-bottom: 4rpx;
  }

  &__hot-icon {
    position: absolute;
    top: 0;
    right: 0;
    flex-shrink: 0;
    height: 56rpx;
    padding: 0 16rpx 0 24rpx;
    background-color: var(--v-bg-brand-1);
    clip-path: polygon(0% 0%, 100% 0%, 100% 100%, 12% 100%);
  }

  &__price-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16rpx;
    margin-top: 24rpx;
  }

  &__price-wrap {
    display: flex;
    align-items: flex-end;
    gap: 12rpx;
    min-width: 0;
  }

  &__price {
    .text-headline-4();
    color: var(--v-text-brand-1);
  }

  &__price-unit {
    .text-caption-1b();
    color: var(--v-text-950);
    padding-bottom: 8rpx;
  }

  &__discount {
    display: flex;
    align-items: center;
    gap: 8rpx;
    flex-shrink: 0;
  }

  &__discount-text {
    .text-caption-1b();
    color: var(--v-text-brand-1);
  }

  &__discount-badge {
    .text-caption-1b();
    color: var(--v-text-brand-1);
    background: var(--v-bg-brand-1-light);
    padding: 0 8rpx;
    white-space: nowrap;
  }

  &__stats {
    display: flex;
    justify-content: space-between;
    padding-top: 32rpx;
  }

  &__stat {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 12rpx;
    padding: 0 8rpx;
  }

  &__stat-label {
    .text-caption-1();
    color: var(--v-text-500);
  }

  &__stat-value {
    .text-caption-1b();
    color: var(--v-text-950);
  }
}
</style>
