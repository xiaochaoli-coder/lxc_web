<script lang="ts" setup>
import type { TokenMarketH24Summary } from '@valulu/api/ai'
import CoinImage from '@/components/CoinImage'
import { $t } from '@/utils'
import H24SignalDonutChart from './H24SignalDonutChart.vue'
import { getH24ConclusionPresentation } from './tokenMarketH24Summary'

interface Props {
  btcSummary?: TokenMarketH24Summary
  ethSummary?: TokenMarketH24Summary
  btcIcon?: string
  ethIcon?: string
}

const props = defineProps<Props>()

const showOverview = computed(() => !!props.btcSummary || !!props.ethSummary)

const isSingleCard = computed(() => {
  const hasBtc = !!props.btcSummary
  const hasEth = !!props.ethSummary
  return hasBtc !== hasEth
})
</script>

<template>
  <div v-if="showOverview" class="h24-summary-overview">
    <div class="h24-summary-overview__title mas-section-title">
      <span class="mas-section-title__main">{{ $t('marketAnalysisDialog.h24OverviewTitleMain') }}</span>
      <span class="mas-section-title__dot">·</span>
      <span class="mas-section-title__sub">{{ $t('marketAnalysisDialog.h24OverviewTitleSub') }}</span>
    </div>
    <div class="h24-summary-overview__body flex gap-8px">
      <div
        v-if="props.btcSummary"
        class="h24-summary-overview__card flex flex-col"
        :class="isSingleCard && 'h24-summary-overview__card--single'"
      >
        <div class="h24-summary-overview__head flex items-center justify-center gap-8px">
          <div class="flex flex-items-center gap-4px min-w-0">
            <CoinImage :src="props.btcIcon" size="16" />
            <span class="text-caption-1b color-text-950">BTC</span>
          </div>
          <span
            class="h24-summary-overview__pill text-caption-2"
            :class="`h24-summary-overview__pill--${getH24ConclusionPresentation(props.btcSummary.conclusion).pillClass}`"
          >
            {{ getH24ConclusionPresentation(props.btcSummary.conclusion).text }}
          </span>
        </div>
        <H24SignalDonutChart
          :summary="props.btcSummary"
          :coin-icon="props.btcIcon"
          :centered="isSingleCard"
        />
      </div>
      <div
        v-if="props.ethSummary"
        class="h24-summary-overview__card flex flex-col"
        :class="isSingleCard && 'h24-summary-overview__card--single'"
      >
        <div class="h24-summary-overview__head flex items-center justify-center gap-8px">
          <div class="flex flex-items-center gap-4px min-w-0">
            <CoinImage :src="props.ethIcon" size="16" />
            <span class="text-caption-1b color-text-950">ETH</span>
          </div>
          <span
            class="h24-summary-overview__pill text-caption-2"
            :class="`h24-summary-overview__pill--${getH24ConclusionPresentation(props.ethSummary.conclusion).pillClass}`"
          >
            {{ getH24ConclusionPresentation(props.ethSummary.conclusion).text }}
          </span>
        </div>
        <H24SignalDonutChart
          :summary="props.ethSummary"
          :coin-icon="props.ethIcon"
          :centered="isSingleCard"
        />
      </div>
    </div>
  </div>
</template>

<style lang="less" scoped>
@import '@valulu/style/mixins.less';
@import './_section.less';

.h24-summary-overview {
  display: flex;
  flex-direction: column;
  gap: 12px;
  flex-shrink: 0;
  overflow: visible;

  &__body {
    width: 100%;
  }

  &__card {
    gap: 12px;
    padding: 12px;
    background: var(--v-bg-50);
    flex: 1;
    min-width: 0;

    &--single {
      width: 100%;
      flex: 1 1 100%;
      align-items: center;
    }
  }

  &__head {
    margin-bottom: 0;
    width: 100%;
  }

  &__pill {
    display: inline-flex;
    align-items: center;
    flex-shrink: 0;
    padding: 4px 8px;

    &--oscillate {
      background: var(--v-state-warning-100);
      color: var(--v-state-warning-500);
    }

    &--bullish {
      background: var(--v-state-warning-100);
      color: var(--v-state-warning-500);
    }

    &--bearish {
      background: var(--v-state-warning-100);
      color: var(--v-state-warning-500);
    }

    &--market-bullish {
      background: var(--v-state-success-100);
      color: var(--v-state-success-500);
    }

    &--market-bearish {
      background: var(--v-state-error-100);
      color: var(--v-state-error-500);
    }
  }
}
</style>
