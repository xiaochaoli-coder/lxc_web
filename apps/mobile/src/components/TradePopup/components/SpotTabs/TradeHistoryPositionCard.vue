<script setup lang="ts">
import type { FuturesHistoryPositionItem } from '@valulu/api/tradeApi'
import dayjs from 'dayjs'
import { useAppStore } from '@/stores/app'
import { $b } from '@/utils'
import { formatHistoryPositionPrice, formatTradeValue } from './utils'

interface Props {
  position: FuturesHistoryPositionItem
}

const props = defineProps<Props>()
const appStore = useAppStore()
const isExpanded = ref(false)

const sideClass = computed(() => {
  if (props.position.holdSide === 'long') return 'is-long'
  if (props.position.holdSide === 'short') return 'is-short'
  return ''
})
const sideLabel = computed(() => {
  if (props.position.holdSide === 'long')
    return $t('user.tradeApiFuturesHoldLong')
  if (props.position.holdSide === 'short')
    return $t('user.tradeApiFuturesHoldShort')
  return '--'
})

function formatMarginMode(value: FuturesHistoryPositionItem['marginMode']) {
  if (value === 'crossed') return $t('user.tradeDialogMarginCross')
  if (value === 'isolated') return $t('user.tradeDialogMarginIsolated')
  return '--'
}

function formatSignedAmount(value: string | null) {
  if (value === null || value === '') return '--'
  const compared = $b(value).comparedTo(0)
  if (!compared) return $b(value).toFormat(2, 1)
  return `${compared > 0 ? '+' : '-'}${$b(value).abs().toFormat(2, 1)}`
}

function formatFee(value: string | null) {
  if (value === null || value === '') return '--'
  return $b(value).toFormat(4, 1)
}

function formatTime(value: string | null) {
  if (!value) return '--'

  const timestamp = Number(value)
  const date = Number.isFinite(timestamp) ? dayjs(timestamp) : dayjs(value)
  return date.isValid() ? date.format('MM/DD HH:mm:ss') : '--'
}

const positionFields = computed(() => [
  { key: 'margin-mode', label: $t('token.historyPositionMarginMode'), value: formatMarginMode(props.position.marginMode) },
  { key: 'open-avg-price', label: $t('token.historyPositionOpenAvgPrice'), value: formatHistoryPositionPrice(props.position.openAvgPrice) },
  { key: 'close-avg-price', label: $t('token.historyPositionCloseAvgPrice'), value: formatHistoryPositionPrice(props.position.closeAvgPrice) },
  { key: 'open-total', label: $t('token.historyPositionOpenTotal'), value: formatTradeValue(props.position.openTotalPos) },
  { key: 'close-total', label: $t('token.historyPositionCloseTotal'), value: formatTradeValue(props.position.closeTotalPos) },
  { key: 'realized-pnl', label: $t('token.contractPositionRealizedPnl'), value: formatSignedAmount(props.position.realizedPnl), signedValue: props.position.realizedPnl },
  { key: 'net-profit', label: $t('token.historyPositionNetProfit'), value: formatSignedAmount(props.position.netProfit), signedValue: props.position.netProfit },
  { key: 'funding', label: $t('token.historyPositionFunding'), value: formatFee(props.position.totalFunding) },
  { key: 'open-fee', label: $t('token.historyPositionOpenFee'), value: formatFee(props.position.openFee) },
  { key: 'close-fee', label: $t('token.historyPositionCloseFee'), value: formatFee(props.position.closeFee) },
  { key: 'open-time', label: $t('token.historyPositionOpenTime'), value: formatTime(props.position.createdTime) },
  { key: 'close-time', label: $t('token.historyPositionCloseTime'), value: formatTime(props.position.updatedTime) }
])

const visiblePositionFields = computed(() => isExpanded.value ? positionFields.value : positionFields.value.slice(0, 6))

function getValueClass(value?: string | null) {
  if (value === null || value === undefined || value === '') return ''
  const compared = $b(value).comparedTo(0)
  if (compared > 0) return 'is-profit'
  if (compared < 0) return 'is-loss'
  return ''
}
</script>

<template>
  <view class="trade-history-position-card">
    <view class="trade-history-position-card__header">
      <view class="text-body-3b color-text-950 text-ellipsis overflow-hidden">
        {{ position.symbol }}
      </view>
    </view>

    <view class="trade-history-position-card__meta mt-32rpx">
      <text class="trade-history-position-card__tag text-caption-1" :class="sideClass">
        {{ sideLabel }}
      </text>
    </view>

    <view class="trade-history-position-card__grid mt-32rpx">
      <view
        v-for="field in visiblePositionFields"
        :key="field.key"
        class="trade-history-position-card__field"
        :class="!isExpanded && field.key === 'realized-pnl' && 'has-expand-control'"
      >
        <text class="text-caption-2 color-text-500">
          {{ field.label }}
        </text>
        <text
          class="trade-history-position-card__value mt-8rpx text-caption-1 color-text-950"
          :class="getValueClass(field.signedValue)"
        >
          {{ field.value }}
        </text>
      </view>

      <view
        class="trade-history-position-card__expand"
        role="button"
        :aria-label="isExpanded ? $t('layout.collapse') : $t('layout.expand')"
        @click.stop="isExpanded = !isExpanded"
      >
        <v-svg-icon
          :icon="isExpanded ? 'TaillessLineArrowUp1' : 'TaillessLineArrowDown1'"
          size="32rpx"
          :fixed-color="false"
          :color="appStore.semanticColor.icon['500']"
        />
      </view>
    </view>
  </view>
</template>

<style scoped lang="less">
.trade-history-position-card {
  padding: 24rpx 0 32rpx;
  border-bottom: 1rpx solid var(--v-border-200);

  &__header,
  &__meta {
    display: flex;
    align-items: center;
  }

  &__meta {
    gap: 16rpx;
  }

  &__tag {
    padding: 2rpx 10rpx;

    &.is-long {
      color: var(--v-state-success-500);
      background: var(--v-state-success-50);
    }

    &.is-short {
      color: var(--v-state-error-500);
      background: var(--v-state-error-50);
    }
  }

  &__grid {
    position: relative;
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    row-gap: 32rpx;
    column-gap: 24rpx;
  }

  &__field {
    min-width: 0;
    display: flex;
    flex-direction: column;

    &.has-expand-control {
      padding-right: 48rpx;
    }
  }

  &__value {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;

    &.is-profit {
      color: var(--v-state-success-500);
    }

    &.is-loss {
      color: var(--v-state-error-500);
    }
  }

  &__expand {
    position: absolute;
    right: 0;
    bottom: -8rpx;
    width: 48rpx;
    height: 48rpx;
    display: flex;
    align-items: center;
    justify-content: flex-end;
  }
}
</style>
