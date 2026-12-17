<script setup lang="ts">
import type { TradeMarketSymbolItem } from '@valulu/api/trade'
import type { FillByTokenItem } from '@valulu/api/tradeOrder'
import { formatOrderTime, formatTradeFee, formatTradePrice, formatTradeValue } from './utils'

interface Props {
  fill: FillByTokenItem
  symbols?: TradeMarketSymbolItem[]
}

const props = withDefaults(defineProps<Props>(), {
  symbols: () => []
})

const directionClass = computed(() => {
  if (props.fill.direction === 'BUY')
    return 'is-buy'
  if (props.fill.direction === 'SELL')
    return 'is-sell'
  if (props.fill.direction === 'OPEN_LONG' || props.fill.direction === 'OPEN_SHORT')
    return 'is-buy'
  if (props.fill.direction === 'CLOSE_LONG' || props.fill.direction === 'CLOSE_SHORT')
    return 'is-sell'
  return ''
})
const directionLabel = computed(() => {
  if (props.fill.direction === 'BUY')
    return $t('mock.buy')
  if (props.fill.direction === 'SELL')
    return $t('mock.sell')
  if (props.fill.direction === 'OPEN_LONG')
    return $t('user.tradeDialogOpenLong')
  if (props.fill.direction === 'OPEN_SHORT')
    return $t('user.tradeDialogOpenShort')
  if (props.fill.direction === 'CLOSE_LONG')
    return $t('user.tradeDialogCloseLong')
  if (props.fill.direction === 'CLOSE_SHORT')
    return $t('user.tradeDialogCloseShort')
  return '--'
})
const symbolCoinText = computed(() => `${props.fill.symbol} | ${props.fill.coin || '--'}`)
const liquidityLabel = computed(() => {
  if (props.fill.liquidity === 'MAKER')
    return $t('token.contractFillLiquidityMaker')
  if (props.fill.liquidity === 'TAKER')
    return $t('token.contractFillLiquidityTaker')
  return '--'
})
const feeText = computed(() => {
  const fee = formatTradeFee(props.fill.fee)
  if (fee === '--' || !props.fill.feeCurrency)
    return fee
  return `${fee} ${props.fill.feeCurrency}`
})

const fillFields = computed(() => [
  {
    key: 'size',
    label: $t('token.contractFillSize'),
    value: formatTradeValue(props.fill.size)
  },
  {
    key: 'price',
    label: $t('token.contractFillPrice'),
    value: formatTradePrice(props.fill.price)
  },
  {
    key: 'liquidity',
    label: $t('token.contractFillLiquidity'),
    value: liquidityLabel.value
  },
  {
    key: 'fee',
    label: $t('token.contractFillFee'),
    value: feeText.value
  }
])
</script>

<template>
  <view class="trade-fill-card">
    <view class="trade-fill-card__header">
      <view class="text-body-3b color-text-950 text-ellipsis overflow-hidden">
        {{ symbolCoinText }}
      </view>
    </view>

    <view class="trade-fill-card__meta mt-32rpx">
      <text class="trade-fill-card__tag text-caption-1" :class="directionClass">
        {{ directionLabel }}
      </text>
      <text class="text-caption-1 color-text-500">
        {{ formatOrderTime(fill.time) }}
      </text>
    </view>

    <view class="trade-fill-card__grid mt-32rpx">
      <view
        v-for="field in fillFields"
        :key="field.key"
        class="trade-fill-card__field"
      >
        <text class="text-caption-2 color-text-500">
          {{ field.label }}
        </text>
        <text class="trade-fill-card__value mt-8rpx text-caption-1 color-text-950">
          {{ field.value }}
        </text>
      </view>
    </view>
  </view>
</template>

<style scoped lang="less">
.trade-fill-card {
  padding: 24rpx 0 32rpx;
  border-bottom: 1rpx solid var(--v-border-200);

  &__header,
  &__meta {
    display: flex;
    align-items: center;
  }

  &__header {
    justify-content: space-between;
    gap: 24rpx;
  }

  &__meta {
    gap: 16rpx;
  }

  &__tag {
    padding: 2rpx 10rpx;
    color: var(--v-text-950);
    background: var(--v-bg-100);

    &.is-buy {
      color: var(--v-state-success-500);
      background: var(--v-state-success-50);
    }

    &.is-sell {
      color: var(--v-state-error-500);
      background: var(--v-state-error-50);
    }
  }

  &__grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    row-gap: 32rpx;
    column-gap: 24rpx;
  }

  &__field {
    min-width: 0;
    display: flex;
    flex-direction: column;
  }

  &__value {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
</style>
