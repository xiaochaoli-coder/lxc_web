<script setup lang="tsx">
import type { StrategyPageSummary } from '@valulu/api/strategy'
import { $b } from '@/utils'
import { riskLabelI18nKey } from '../riskLabelI18nKey'
import Chart from './Chart.vue'

defineProps<{
  strategy: StrategyPageSummary
}>()

function Cagr({ cagr }: { cagr: string | null }) {
  if (cagr === null) return <div class="text-body-3b color-text-500">--</div>

  const bnCagr = $b(cagr).times(100)
  return (
    <div
      class="text-body-3b"
      style={{
        color: bnCagr.gte(0)
          ? 'var(--v-state-success-500)'
          : 'var(--v-state-error-500)'
      }}
    >
      {bnCagr.gte(0) ? '+' : '-'}
      {`${bnCagr.toFixed(1)}%`}
    </div>
  )
}

function formatTotalReturn(totalReturn?: string | number | null) {
  if (totalReturn === null || totalReturn === undefined) return '--'

  const totalReturnPercent = $b(totalReturn).times(100)
  if (!totalReturnPercent.isFinite()) return '--'

  const isPositive = totalReturnPercent.gt(0)
  const isNegative = totalReturnPercent.lt(0)
  const sign = isPositive ? '+' : isNegative ? '-' : ''

  return `${sign}${totalReturnPercent.abs().toFixed(2)}%`
}

function getTotalReturnColor(totalReturn?: string | number | null) {
  if (totalReturn === null || totalReturn === undefined) return 'color-text-500'

  const totalReturnPercent = $b(totalReturn).times(100)
  if (!totalReturnPercent.isFinite()) return 'color-text-500'
  if (totalReturnPercent.gt(0)) return 'color-state-success-500'
  if (totalReturnPercent.lt(0)) return 'color-state-error-500'
  return 'color-text-500'
}

function getRiskLabelText(riskLabel: string | null) {
  if (riskLabel === null) return '--'

  const i18nKey = riskLabelI18nKey[riskLabel]
  return i18nKey ? $t(i18nKey) : riskLabel.toUpperCase()
}

function formatDrawdown(value?: string | null) {
  if (value === null || value === undefined) return '--'

  return `${$b(value).abs().times(100).toFixed(2)}%`
}
</script>

<template>
  <RouterLink
    v-slot="{ navigate }"
    custom
    :to="{
      name: 'StrategyDetail',
      params: { strategyId: strategy.id },
    }"
  >
    <div
      class="block p-16px b-1px b-solid border-border-200 cursor-pointer no-underline"
      role="link"
      tabindex="0"
      @click="navigate()"
      @keydown.enter="navigate()"
      @keydown.space.prevent="navigate()"
    >
      <div class="flex items-center gap-4px text-caption-2">
        <div :class="`px-5px py-1px risk-label ${strategy.riskLabel}`">
          {{ getRiskLabelText(strategy.riskLabel) }}
        </div>
        <div class="px-5px py-1px bg-bg-50 color-bg-500">
          {{ $t("strategy.leverage", { value: strategy.maxLeverage ?? "--" }) }}
        </div>
      </div>
      <div class="mt-8px text-body-2b color-text-950 truncate">
        {{ strategy.name }}
      </div>
      <div
        class="mt-8px h-48px text-body-3 color-text-500 break-all description"
      >
        {{ strategy.description }}
      </div>

      <div class="mt-16px flex items-center">
        <div class="flex-1 flex flex-col justify-center gap-4px">
          <div class="text-caption-2 color-text-500">
            总收益率
          </div>
          <div
            class="text-headline-4" :class="[
              getTotalReturnColor(strategy.totalReturn),
            ]"
          >
            {{ formatTotalReturn(strategy.totalReturn) }}
          </div>
        </div>
        <Chart class="flex-1" :strategy="strategy" />
      </div>

      <div class="mt-8px flex items-center">
        <div class="flex-1 flex flex-col justify-center gap-4px">
          <div class="text-caption-2 color-text-500">
            {{ $t("strategy.cagr") }}
          </div>
          <Cagr
            :cagr="
              strategy.performance?.navKind === 'backtest'
                ? strategy.performance?.cagr
                : strategy.backtestCagr
            "
          />
        </div>

        <div class="flex-1 flex flex-col justify-center gap-4px">
          <div class="text-caption-2 color-text-500">
            {{ $t("strategy.maxDrawdownLast30Days") }}
          </div>
          <div class="text-body-3b color-text-500">
            {{ formatDrawdown(strategy.maxDrawdown30d) }}
          </div>
        </div>

        <div class="flex-1 flex flex-col justify-center gap-4px">
          <div class="text-caption-2 color-text-500">
            {{ $t("strategy.tokens") }}
          </div>
          <div class="token-list">
            <RouterLink
              v-for="token in strategy.tokens"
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
        </div>
      </div>
      <div class="my-16px b-b-1px b-b-solid border-border-200" />
      <t-button disabled block>
        {{ $t("strategy.copyStrategyComingSoon") }}
      </t-button>
    </div>
  </RouterLink>
</template>

<style scoped lang="less">
@import '@/styles/mixin.less';

.description {
  .text-overflow-ellipsis(2);
}

.risk-label {
  &.low {
    color: var(--v-state-success-500);
    background-color: var(--v-state-success-100);
  }
  &.medium {
    color: var(--v-state-warning-500);
    background-color: var(--v-state-warning-100);
  }
  &.high {
    color: var(--v-state-error-500);
    background-color: var(--v-state-error-100);
  }
}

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
