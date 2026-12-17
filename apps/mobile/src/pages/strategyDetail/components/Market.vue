<script setup lang="ts">
import type { StrategyDetailResult } from '@valulu/api/strategy'
import { $b, $t } from '@/utils'
import {
  EMPTY_VALUE,
  formatDecimal,
  formatLeverage,
  formatPercentage,
  getChangeClass,
  getStrategyCagr
} from '../utils'

const props = defineProps<{ strategyDetail?: StrategyDetailResult }>()

type StrategyToken = NonNullable<StrategyDetailResult['riskScope']>['tokens'][number]

interface MetricItem {
  label: string
  value?: string
  valueClass?: string
  tokens?: StrategyToken[]
}

function formatDrawdown(value?: string | null) {
  if (value === null || value === undefined) return EMPTY_VALUE

  const drawdown = $b(value)
  return drawdown.isFinite()
    ? `${drawdown.abs().times(100).toFixed(2)}%`
    : EMPTY_VALUE
}

const items = computed<MetricItem[]>(() => {
  const analytics = props.strategyDetail?.analytics?.metrics
  const cagr = getStrategyCagr(props.strategyDetail?.summary)
  const performance = props.strategyDetail?.strategy.performance
  const sharpe = analytics ? analytics.sharpe : performance?.sharpe
  const maxDrawdown = analytics
    ? analytics.maxDrawdown.rate
    : props.strategyDetail?.calculatedMetrics?.maxDrawdown ?? performance?.maxDrawdown
  const maxDrawdown30d = analytics?.maxDrawdown30d
  const tokens = props.strategyDetail?.riskScope?.tokens.filter(token => token.symbol.trim()) ?? []

  return [
    { label: $t('strategy.cagr'), value: formatPercentage(cagr, true), valueClass: getChangeClass(cagr) },
    { label: $t('strategy.sharpeRatio'), value: formatDecimal(sharpe) },
    {
      label: $t('strategy.historicalMaxDrawdown'),
      value: formatDrawdown(maxDrawdown)
    },
    {
      label: $t('strategy.maxDrawdownLast30Days'),
      value: formatDrawdown(maxDrawdown30d)
    },
    {
      label: $t('strategy.maxLeverage'),
      value: formatLeverage(props.strategyDetail?.riskScope?.maxLeverage)
    },
    tokens.length ? { label: $t('strategy.tokens'), tokens } : { label: $t('strategy.tokens'), value: EMPTY_VALUE }
  ]
})
</script>

<template>
  <view class="section">
    <view class="text-caption-1b color-text-950">
      {{ $t('strategy.overview') }}
    </view>
    <view class="overview-grid mt-32rpx">
      <view v-for="item in items" :key="item.label" class="overview-item">
        <view class="text-caption-2 color-text-500">
          {{ item.label }}
        </view>
        <view v-if="item.tokens" class="token-list mt-8rpx">
          <view v-for="token in item.tokens" :key="token.vsTokenId" class="token-icon">
            <image :src="token.icon" :alt="token.symbol" mode="aspectFill" />
          </view>
        </view>
        <view v-else class="mt-8rpx text-body-3b" :class="item.valueClass || 'color-text-500'">
          {{ item.value }}
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped lang="less">
.section {
  padding: 32rpx;
  border-bottom: 1px solid var(--v-border-200);
}
.overview-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 28rpx 20rpx;
}
.overview-item {
  min-width: 0;
}
.token-list {
  display: flex;
  align-items: center;
  min-height: 40rpx;
}
.token-icon {
  width: 40rpx;
  height: 40rpx;
  margin-left: -12rpx;
  overflow: hidden;
  border: 2rpx solid var(--v-bg-000);
  border-radius: 50%;
  background: var(--v-bg-brand-1-light);
}
.token-icon:first-child {
  margin-left: 0;
}
.token-icon image {
  width: 100%;
  height: 100%;
}
</style>
