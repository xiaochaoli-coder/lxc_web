<script setup lang="ts">
import type { StrategyDetailResult } from '@valulu/api/strategy'

import { $b } from '@/utils'

interface Props {
  strategyDetail?: StrategyDetailResult
}

interface MarketMetric {
  label: string
  value?: string
  valueClass?: string
  tokens?: StrategyToken[]
}

type StrategyToken = NonNullable<
  StrategyDetailResult['riskScope']
>['tokens'][number]

const props = defineProps<Props>()

const EMPTY_VALUE = '--'

function formatDecimal(value?: string | null) {
  return !value ? EMPTY_VALUE : $b(value).toFormat(2)
}

function formatDrawdown(value?: string | null) {
  return value === null || value === undefined
    ? EMPTY_VALUE
    : `${$b(value).abs().times(100).toFixed(2)}%`
}

function formatLeverage(value?: string | null) {
  if (value === null || value === undefined) return EMPTY_VALUE

  const leverage = $b(value)
  if (!leverage.isFinite()) return EMPTY_VALUE

  return `${leverage.toFixed(4).replace(/\.?0+$/, '')}x`
}

const items = computed(() => {
  const analytics = props.strategyDetail?.analytics?.metrics
  const summary = props.strategyDetail?.summary
  const performance = props.strategyDetail?.strategy.performance
  const cagr
    = summary?.performance?.navKind === 'backtest'
      ? summary.performance.cagr
      : summary?.backtestCagr
  const sharpe = analytics ? analytics.sharpe : performance?.sharpe
  const maxDrawdown = analytics
    ? analytics.maxDrawdown.rate
    : (props.strategyDetail?.calculatedMetrics?.maxDrawdown
      ?? performance?.maxDrawdown)
  const maxDrawdown30d = analytics?.maxDrawdown30d
  const tokens
    = props.strategyDetail?.riskScope?.tokens.filter(token =>
      token.symbol.trim()
    ) ?? []

  return [
    {
      label: $t('strategy.cagr'),
      value:
        cagr === null || cagr === undefined
          ? EMPTY_VALUE
          : `${cagr.startsWith('-') ? '' : '+'}${$b(cagr).times(100).toFixed(2)}%`,
      valueClass:
        cagr === null || cagr === undefined
          ? 'color-text-500'
          : $b(cagr).lt(0)
            ? 'color-state-error-500'
            : 'color-state-success-500'
    },
    {
      label: $t('strategy.sharpeRatio'),
      value: formatDecimal(sharpe)
    },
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
    tokens.length
      ? { label: $t('strategy.tokens'), tokens }
      : { label: $t('strategy.tokens'), value: EMPTY_VALUE }
  ] satisfies MarketMetric[]
})
</script>

<template>
  <div
    class="grid grid-cols-2 gap-16px p-20px b-solid b-1px border-border-200 md:grid-cols-3 xl:grid-cols-6"
  >
    <div v-for="item in items" :key="item.label" class="min-w-0">
      <div class="text-caption-2 color-text-500">
        {{ item.label }}
      </div>
      <div v-if="item.tokens" class="token-list mt-4px">
        <RouterLink
          v-for="token in item.tokens"
          :key="token.vsTokenId"
          :to="{
            name: 'Token',
            query: { keyword: token.vsTokenId },
          }"
          class="token-link"
          :aria-label="token.symbol"
          @click.stop
        >
          <img
            :src="token.icon"
            :alt="token.symbol"
            class="w-20px h-20px rounded-full"
          >
        </RouterLink>
      </div>
      <div
        v-else
        class="mt-4px text-body-1b"
        :class="item.valueClass ?? 'color-text-500'"
      >
        {{ item.value }}
      </div>
    </div>
  </div>
</template>

<style scoped lang="less">
.token-list {
  display: flex;
  align-items: center;
}

.token-link {
  position: relative;
  display: block;
  flex: 0 0 auto;
  line-height: 0;
  transition: transform 200ms cubic-bezier(0.25, 1, 0.5, 1);

  &:not(:first-child) {
    margin-left: -6px;
  }

  &::after {
    position: absolute;
    inset: -2px;
    border: 2px solid var(--v-border-brand-1);
    border-radius: 50%;
    content: '';
    opacity: 0;
    pointer-events: none;
    transition: opacity 200ms cubic-bezier(0.25, 1, 0.5, 1);
  }

  &:is(:hover, :focus-visible) {
    z-index: 1;
  }

  &:is(:hover, :focus-visible)::after {
    opacity: 1;
  }

  &:is(:hover, :focus-visible) ~ & {
    transform: translateX(8px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .token-link,
  .token-link::after {
    transition: none;
  }
}
</style>
