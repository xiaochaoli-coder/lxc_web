<script setup lang="ts">
import type { TradeMarketSymbolItem } from '@valulu/api/trade'
import type { TradeOrderItem } from '@valulu/api/tradeOrder'
import { useAppStore } from '@/stores/app'
import { $b } from '@/utils'
import {
  canCancelOrder,
  formatOrderTime,
  formatTradeOrderDecimal,
  formatTradePrice,
  getOrderTypeLabel,
  getTradeOrderSideLabel
} from './utils'

interface Props {
  order: TradeOrderItem
  symbols?: TradeMarketSymbolItem[]
  variant?: 'current' | 'history'
  canceling?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  symbols: () => [],
  variant: 'current',
  canceling: false
})

const emit = defineEmits<{
  cancel: [order: TradeOrderItem]
}>()

const appStore = useAppStore()

const sideClass = computed(() =>
  props.order.side === 1 ? 'is-buy' : 'is-sell'
)
const isExpanded = ref(false)
const feeText = computed(() => {
  const fee = formatTradeOrderDecimal(props.order.fee)
  if (fee === '--' || !props.order.feeCurrency) return fee
  return `${fee} ${props.order.feeCurrency}`
})

function formatTpslTradeValue(price: string | null) {
  if (!price) return '--'

  return $b(price).times(props.order.size).toPrice()
}

const orderFields = computed(() => [
  {
    key: 'price',
    label: $t('mock.price'),
    value: formatTradePrice(props.order.price)
  },
  {
    key: 'amount',
    label: $t('mock.amount'),
    value: formatTradeOrderDecimal(props.order.size)
  },
  {
    key: 'total',
    label: $t('mock.total'),
    value: formatTradeOrderDecimal(props.order.tradeValue)
  },
  {
    key: 'filled',
    label: $t('user.tradeApiOrderFilled'),
    value: formatTradeOrderDecimal(props.order.filledSize)
  },
  {
    key: 'average-price',
    label: $t('user.tradeApiAvgFilledPrice'),
    value: formatTradePrice(props.order.avgPrice)
  },
  {
    key: 'fee',
    label: $t('user.tradeApiOrderFee'),
    value: feeText.value
  },
  {
    key: 'take-profit-trigger-price',
    label: $t('user.tradeApiOrderTpTriggerPrice'),
    value: formatTradePrice(props.order.takeProfitPrice)
  },
  {
    key: 'stop-loss-trigger-price',
    label: $t('user.tradeApiOrderSlTriggerPrice'),
    value: formatTradePrice(props.order.stopLossPrice)
  },
  {
    key: 'take-profit-trade-value',
    label: $t('user.tradeApiOrderTpTradeValue'),
    value: formatTpslTradeValue(props.order.takeProfitPrice)
  },
  {
    key: 'stop-loss-trade-value',
    label: $t('user.tradeApiOrderSlTradeValue'),
    value: formatTpslTradeValue(props.order.stopLossPrice)
  }
])

const visibleOrderFields = computed(() => {
  return isExpanded.value ? orderFields.value : orderFields.value.slice(0, 6)
})
</script>

<template>
  <view class="trade-order-card">
    <view class="trade-order-card__header">
      <view class="text-body-3b color-text-950 text-ellipsis overflow-hidden">
        {{ order.symbol }}
      </view>
      <text
        v-if="variant === 'current' && canCancelOrder(order)"
        class="trade-order-card__cancel text-caption-2 color-text-500"
        :class="canceling && 'is-disabled'"
        @click="!canceling && emit('cancel', order)"
      >
        {{ canceling ? $t("common.loading") : $t("user.tradeApiCancelOrder") }}
      </text>
    </view>

    <view class="trade-order-card__meta mt-32rpx">
      <text class="trade-order-card__tag text-caption-1 color-text-950">
        {{ getOrderTypeLabel(order.orderType) }}
      </text>
      <text class="trade-order-card__tag text-caption-1" :class="sideClass">
        {{ getTradeOrderSideLabel(order) }}
      </text>
      <text class="text-caption-1 color-text-500">
        {{ formatOrderTime(order.createTime) }}
      </text>
    </view>

    <view class="trade-order-card__grid mt-32rpx">
      <view
        v-for="field in visibleOrderFields"
        :key="field.key"
        class="trade-order-card__field"
        :class="!isExpanded && field.key === 'fee' && 'has-expand-control'"
      >
        <text class="text-caption-2 color-text-500">
          {{ field.label }}
        </text>
        <text
          class="trade-order-card__value mt-8rpx text-caption-1 color-text-950"
        >
          {{ field.value }}
        </text>
      </view>

      <view
        class="trade-order-card__expand"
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
.trade-order-card {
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

  &__cancel {
    flex-shrink: 0;

    &.is-disabled {
      opacity: 0.5;
    }
  }
}
</style>
