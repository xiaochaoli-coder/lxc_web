<script setup lang="ts">
import type { TokenMarketH24Summary } from '@valulu/api/ai'
import CoinImage from '@/components/CoinImage'
import { useAppStore } from '@/stores/app'
import { getH24ConclusionPresentation } from '../tokenMarketH24Summary'
import H24SignalDonutChart from './H24SignalDonutChart.vue'

interface Props {
  btcSummary?: TokenMarketH24Summary
  ethSummary?: TokenMarketH24Summary
  btcIcon?: string
  ethIcon?: string
}

const props = defineProps<Props>()

const appStore = useAppStore()

const showOverview = computed(() => !!props.btcSummary || !!props.ethSummary)
</script>

<template>
  <view v-if="showOverview" class="h24-summary-overview">
    <!--    <view class="h24-summary-overview__title"> -->
    <!--      <SvgIcon icon="Long" size="32rpx" :color="appStore.semanticColor.icon['950']" /> -->
    <!--      <text class="h24-summary-overview__title-text"> -->
    <!--        {{ $t('marketAnalysisDialog.h24OverviewTitle') }} -->
    <!--      </text> -->
    <!--    </view> -->
    <view class="h24-summary-overview__body">
      <view
        v-if="props.btcSummary"
        class="h24-summary-overview__card flex flex-1 flex-col items-stretch gap-16rpx p-16rpx bg-bg-50 min-w-0"
      >
        <view class="h24-summary-overview__head">
          <view class="h24-summary-overview__symbol">
            <CoinImage :src="props.btcIcon" size="32" />
            <text class="h24-summary-overview__symbol-text">
              BTC
            </text>
          </view>
          <text
            class="h24-summary-overview__pill"
            :class="`h24-summary-overview__pill--${getH24ConclusionPresentation(props.btcSummary.conclusion).pillClass}`"
          >
            {{ getH24ConclusionPresentation(props.btcSummary.conclusion).text }}
          </text>
        </view>
        <H24SignalDonutChart :summary="props.btcSummary" />
      </view>
      <view
        v-if="props.ethSummary"
        class="h24-summary-overview__card flex flex-1 flex-col items-stretch gap-16rpx p-16rpx bg-bg-50 min-w-0"
      >
        <view class="h24-summary-overview__head">
          <view class="h24-summary-overview__symbol">
            <CoinImage :src="props.ethIcon" size="32" />
            <text class="h24-summary-overview__symbol-text">
              ETH
            </text>
          </view>
          <text
            class="h24-summary-overview__pill"
            :class="`h24-summary-overview__pill--${getH24ConclusionPresentation(props.ethSummary.conclusion).pillClass}`"
          >
            {{ getH24ConclusionPresentation(props.ethSummary.conclusion).text }}
          </text>
        </view>
        <H24SignalDonutChart :summary="props.ethSummary" />
      </view>
    </view>
  </view>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

.h24-summary-overview {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  margin-bottom: 16rpx;
  flex-shrink: 0;

  &__title {
    display: flex;
    align-items: center;
    gap: 8rpx;
  }

  &__title-text {
    .text-caption-1b();
    color: var(--v-text-950);
  }

  &__body {
    display: flex;
    gap: 16rpx;
  }

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8rpx;
    width: 100%;
  }

  &__symbol {
    display: flex;
    align-items: center;
    gap: 8rpx;
    min-width: 0;
  }

  &__symbol-text {
    .text-caption-1b();
    color: var(--v-text-950);
  }

  &__pill {
    flex-shrink: 0;
    padding: 8rpx 16rpx;
    .text-caption-2();

    &--oscillate {
      background: var(--v-state-warning-100);
      color: var(--v-state-warning-500);
    }

    &--bullish {
      background: var(--v-state-yellow-50);
      color: var(--v-state-yellow-500);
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
      background: var(--v-state-error-50);
      color: var(--v-state-error-500);
    }
  }
}
</style>
