<script setup lang="ts">
import type { StrategyPageSummary } from '@valulu/api/strategy'
import { $b, $t } from '@/utils'
import { riskLabelI18nKey } from '../riskLabelI18nKey'
import { formatPercentage, getChangeClass, getStrategyCagr } from '../utils'
import Chart from './Chart.vue'

defineProps<{ strategy: StrategyPageSummary }>()
const emit = defineEmits<{ click: [] }>()

function getRiskLabelText(riskLabel: string | null) {
  if (riskLabel === null) return '--'

  const i18nKey = riskLabelI18nKey[riskLabel]
  return i18nKey ? $t(i18nKey) : riskLabel.toUpperCase()
}

function formatDrawdown(value?: string | null) {
  if (value === null || value === undefined) return '--'

  const drawdown = $b(value)
  return drawdown.isFinite()
    ? `${drawdown.abs().times(100).toFixed(2)}%`
    : '--'
}
</script>

<template>
  <view
    class="p-b-32rpx b-b-2rpx b-b-solid b-border-200 bg-bg-000 cursor-pointer"
    @click="emit('click')"
  >
    <view class="flex items-center gap-16rpx text-caption-2">
      <text class="risk-label" :class="strategy.riskLabel">
        {{ getRiskLabelText(strategy.riskLabel) }}
      </text>
      <text class="leverage-label color-text-500">
        {{ $t("strategy.leverage", { value: strategy.maxLeverage ?? "--" }) }}
      </text>
    </view>

    <view
      class="mt-16rpx text-body-3b color-text-950 overflow-hidden text-nowrap text-ellipsis"
    >
      {{ strategy.name }}
    </view>
    <view class="mt-16rpx text-caption-1 color-text-500 line-clamp-2">
      {{ strategy.description || "--" }}
    </view>

    <view class="mt-32rpx flex items-center gap-16rpx">
      <view>
        <view class="text-caption-1 color-text-500">
          {{ $t("strategy.cagr") }}
        </view>
        <view
          class="mt-8rpx text-body-2b"
          :class="getChangeClass(getStrategyCagr(strategy))"
        >
          {{ formatPercentage(getStrategyCagr(strategy), true) }}
        </view>
        <view class="mt-8rpx flex items-center gap-16rpx">
          <view class="text-caption-1 color-text-500">
            {{ $t("strategy.maxDrawdownLast30Days") }}
          </view>
          <view class="text-caption-1b color-text-500">
            {{ formatDrawdown(strategy.maxDrawdown30d) }}
          </view>
        </view>

        <view class="mt-8rpx flex items-center gap-16rpx">
          <view class="text-caption-1 color-text-500">
            {{ $t("strategy.tokens") }}
          </view>
          <view class="token-list">
            <view
              v-for="token in strategy.tokens"
              :key="token.vsTokenId"
              class="token-icon"
            >
              <image :src="token.icon" mode="aspectFill" />
            </view>
          </view>
        </view>
      </view>
      <Chart class="min-w-0 flex-1" :strategy="strategy" />
    </view>

    <wd-button class="mt-32rpx" type="info" size="small" block disabled>
      {{ $t("strategy.copyStrategyComingSoon") }}
    </wd-button>
  </view>
</template>

<style scoped lang="less">
.risk-label {
  padding: 2rpx 8rpx;
  color: var(--v-text-500);
  background: var(--v-bg-50);

  &.low {
    color: var(--v-state-success-500);
    background: var(--v-state-success-50);
  }
  &.medium {
    color: var(--v-state-warning-500);
    background: var(--v-state-warning-50);
  }
  &.high {
    color: var(--v-state-error-500);
    background: var(--v-state-error-50);
  }
}
.leverage-label {
  padding: 2rpx 8rpx;
  background: var(--v-bg-50);
}
.token-list {
  display: flex;
  align-items: center;
  min-height: 40rpx;
  padding-left: 8rpx;
}
.token-icon {
  width: 40rpx;
  height: 40rpx;
  margin-left: -12rpx;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2rpx solid var(--v-bg-000);
  border-radius: 50%;
  background: var(--v-bg-brand-1-light);
  color: var(--v-text-brand-1);
  font-size: 20rpx;
  font-weight: 600;
}
.token-icon image {
  width: 100%;
  height: 100%;
}
</style>
