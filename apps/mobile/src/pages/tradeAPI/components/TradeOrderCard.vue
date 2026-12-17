<script setup lang="ts">
import type { TradeOrderItem } from '@valulu/api/tradeOrder'
import { TradeOrderStatus } from '@valulu/enums'
import dayjs from 'dayjs'
import {
  canCancelOrder,
  formatTradePrice,
  formatTradeValue,
  getOrderTypeLabel,
  getSpotSideLabel
} from '@/components/TradePopup/components/SpotTabs/utils'
import { $b } from '@/utils'

interface Props {
  order: TradeOrderItem
  current?: boolean
  canceling?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  current: false,
  canceling: false
})

const emit = defineEmits<{
  cancel: [order: TradeOrderItem]
}>()

const sideClass = computed(() => props.order.side === 1 ? 'is-buy' : 'is-sell')
const showCancel = computed(() => props.current && canCancelOrder(props.order))
const statusText = computed(() => getStatusText(props.order.status))
const orderTime = computed(() => props.order.createTime
  ? dayjs(Number(props.order.createTime)).format('YYYY/MM/DD HH:mm:ss')
  : '--')
const tpslTriggerPrice = computed(() => `${formatTradePrice(props.order.takeProfitPrice)}/${formatTradePrice(props.order.stopLossPrice)}`)
const avgFilledPriceText = computed(() => isEmptyOrZero(props.order.avgPrice) ? '--' : formatTradePrice(props.order.avgPrice))
const feeText = computed(() => {
  const fee = isEmptyOrZero(props.order.fee) ? '--' : $b(props.order.fee).toPrice()
  return fee === '--' || !props.order.feeCurrency ? fee : `${fee} ${props.order.feeCurrency}`
})

function isEmptyOrZero(value: string | null) {
  return value === null || value === '' || $b(value).isZero()
}

function getStatusText(status: TradeOrderItem['status']) {
  const keyMap: Record<TradeOrderItem['status'], string> = {
    [TradeOrderStatus.PENDING]: 'user.tradeOrderStatusPending',
    [TradeOrderStatus.SUBMITTING]: 'user.tradeOrderStatusSubmitting',
    [TradeOrderStatus.SUBMITTED]: 'user.tradeOrderStatusSubmitted',
    [TradeOrderStatus.PARTIAL_FILLED]: 'user.tradeOrderStatusPartialFilled',
    [TradeOrderStatus.FILLED]: 'user.tradeOrderStatusFilled',
    [TradeOrderStatus.CANCEL_PENDING]: 'user.tradeOrderStatusCancelPending',
    [TradeOrderStatus.CANCELLED]: 'user.tradeOrderStatusCancelled',
    [TradeOrderStatus.REJECTED]: 'user.tradeOrderStatusRejected',
    [TradeOrderStatus.UNKNOWN_NEED_CONFIRM]: 'user.tradeOrderStatusUnknownNeedConfirm'
  }

  const key = keyMap[status]
  if (!key)
    return '--'

  const translated = $t(key)
  return translated === key ? '--' : translated
}

function getSideLabel(order: TradeOrderItem) {
  if (order.tradeType !== 2)
    return getSpotSideLabel(order.side)

  if (order.tradeSide === 'open')
    return order.side === 1 ? $t('user.tradeDialogOpenLong') : $t('user.tradeDialogOpenShort')

  return order.side === 1 ? $t('user.tradeDialogCloseShort') : $t('user.tradeDialogCloseLong')
}
</script>

<template>
  <view class="trade-order-card">
    <view class="trade-order-card__header">
      <text class="text-body-3b color-text-950 text-ellipsis overflow-hidden">
        {{ order.symbol }}
      </text>
      <text
        v-if="showCancel"
        class="trade-order-card__action text-caption-1 color-text-brand-1"
        :class="canceling && 'is-disabled'"
        @click="!canceling && emit('cancel', order)"
      >
        {{ canceling ? $t('common.loading') : $t('user.tradeApiCancelOrder') }}
      </text>
      <text v-else class="text-caption-1 color-text-500">
        {{ statusText }}
      </text>
    </view>

    <view class="trade-order-card__meta">
      <text class="trade-order-card__tag text-caption-1 color-text-950">
        {{ getOrderTypeLabel(order.orderType) }}
      </text>
      <text class="trade-order-card__tag text-caption-1" :class="sideClass">
        {{ getSideLabel(order) }}
      </text>
      <text class="trade-order-card__time text-caption-1 color-text-500 text-ellipsis overflow-hidden">
        {{ orderTime }}
      </text>
    </view>

    <view class="trade-order-card__rows">
      <view class="trade-order-card__grid">
        <view class="trade-order-card__field">
          <text class="text-caption-2 color-text-500">
            {{ $t('mock.price') }}
          </text>
          <text class="trade-order-card__value text-caption-1 color-text-950">
            {{ formatTradePrice(order.price) }}
          </text>
        </view>
        <view class="trade-order-card__field">
          <text class="text-caption-2 color-text-500">
            {{ $t('mock.amount') }}
          </text>
          <text class="trade-order-card__value text-caption-1 color-text-950">
            {{ formatTradeValue(order.size) }}
          </text>
        </view>
        <view class="trade-order-card__field">
          <text class="text-caption-2 color-text-500">
            {{ $t('mock.total') }}
          </text>
          <text class="trade-order-card__value text-caption-1 color-text-950">
            {{ formatTradeValue(order.tradeValue) }}
          </text>
        </view>
      </view>
      <view class="trade-order-card__grid">
        <view class="trade-order-card__field">
          <text class="text-caption-2 color-text-500">
            {{ $t('user.tradeApiOrderFilled') }}
          </text>
          <text class="trade-order-card__value text-caption-1 color-text-950">
            {{ formatTradeValue(order.filledSize) }}
          </text>
        </view>
        <view class="trade-order-card__field">
          <text class="text-caption-2 color-text-500">
            {{ $t('user.tradeApiAvgFilledPrice') }}
          </text>
          <text class="trade-order-card__value text-caption-1 color-text-950">
            {{ avgFilledPriceText }}
          </text>
        </view>
        <view class="trade-order-card__field">
          <text class="text-caption-2 color-text-500">
            {{ $t('user.tradeApiOrderTpslFilledPrice') }}
          </text>
          <text class="trade-order-card__value text-caption-1 color-text-950">
            {{ tpslTriggerPrice }}
          </text>
        </view>
      </view>
      <view class="trade-order-card__grid">
        <view class="trade-order-card__field">
          <text class="text-caption-2 color-text-500">
            {{ $t('mock.tpsl') }}
          </text>
          <text class="trade-order-card__value text-caption-1 color-text-950">
            {{ tpslTriggerPrice }}
          </text>
        </view>
        <view class="trade-order-card__field">
          <text class="text-caption-2 color-text-500">
            {{ $t('user.tradeApiOrderFee') }}
          </text>
          <text class="trade-order-card__value text-caption-1 color-text-950">
            {{ feeText }}
          </text>
        </view>
        <view class="trade-order-card__field" aria-hidden="true" />
      </view>
    </view>
  </view>
</template>

<style scoped lang="less">
.trade-order-card {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  padding: 16rpx 32rpx;
  border-bottom: 2rpx solid var(--v-border-200);

  &__header,
  &__meta {
    display: flex;
    align-items: center;
  }

  &__header {
    justify-content: space-between;
    gap: 16rpx;
  }

  &__action {
    flex: none;

    &.is-disabled {
      opacity: 0.5;
    }
  }

  &__meta {
    gap: 16rpx;
    min-width: 0;
  }

  &__tag {
    flex: none;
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

  &__time {
    min-width: 0;
  }

  &__rows {
    display: flex;
    flex-direction: column;
    gap: 16rpx;
  }

  &__grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 24rpx;
  }

  &__field {
    display: flex;
    flex-direction: column;
    min-width: 0;
    gap: 8rpx;
  }

  &__value {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
</style>
