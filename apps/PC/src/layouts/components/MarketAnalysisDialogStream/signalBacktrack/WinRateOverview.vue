<script lang="ts" setup>
import CoinImage from '@/components/CoinImage'
import { $t } from '@/utils'

interface Props {
  winRateBtc: string
  winRateEth: string
  btcIcon?: string
  ethIcon?: string
}

const props = defineProps<Props>()

function winRateColorClass(rate: string) {
  const value = Number.parseFloat(rate)
  if (!Number.isFinite(value))
    return 'color-text-500'
  if (value >= 70)
    return 'win-rate--high'
  if (value >= 50)
    return 'win-rate--mid'
  return 'win-rate--low'
}
</script>

<template>
  <div class="win-rate-overview">
    <div class="win-rate-overview__title flex items-center gap-4px text-caption-1b color-text-950">
      <span class="text-caption-1b flex items-center color-text-950">{{ $t('marketAnalysisDialog.backtrackWinRateTitle') }}</span>
      <span class="mas-section-title__dot text-caption-2 flex items-center color-text-600">·</span>
      <span class="text-caption-2 flex items-center color-text-500">{{ $t('marketAnalysisDialog.backtrackWinRateTitleSub') }}</span>
    </div>
    <div class="win-rate-overview__body flex items-center gap-8px">
      <div class="win-rate-overview__column win-rate-overview__column--btc flex-1 flex items-center justify-between">
        <div class="flex items-center gap-4px">
          <CoinImage :src="props.btcIcon" size="16" />
          <span class="text-caption-1b color-text-600">BTC</span>
        </div>
        <div class="win-rate-overview__value" :class="winRateColorClass(props.winRateBtc)">
          {{ props.winRateBtc }}<span class="win-rate-overview__suffix">%</span>
        </div>
      </div>
      <div class="win-rate-overview__column flex-1 flex items-center justify-between">
        <div class="flex items-center gap-4px">
          <CoinImage :src="props.ethIcon" size="16" />
          <span class="text-caption-1b color-text-600">ETH</span>
        </div>
        <div class="win-rate-overview__value" :class="winRateColorClass(props.winRateEth)">
          {{ props.winRateEth }}<span class="win-rate-overview__suffix">%</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="less" scoped>
@import '@valulu/style/mixins.less';

.win-rate-overview {
  &__title {
    margin-bottom: 12px;
  }

  &__body {
    display: flex;
    align-items: stretch;
  }

  &__divider {
    width: 1px;
    flex-shrink: 0;
    background: var(--v-border-200);
  }

  &__column {
    padding: 8px;
    background: var(--v-bg-50);
  }

  &__value {
    .text-body-2b();
    font-weight: 800;
    line-height: 1;
  }

  &__suffix {
    .text-body-3();
    font-weight: 600;
  }

  &__value.win-rate--high {
    color: var(--v-state-success-500);
  }

  &__value.win-rate--mid {
    color: var(--v-state-warning-500);
  }

  &__value.win-rate--low {
    color: var(--v-state-error-500);
  }
}
</style>
