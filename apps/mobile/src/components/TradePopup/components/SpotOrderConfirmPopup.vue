<script setup lang="ts">
import type { SpotOrderPreview } from '../utils/spotOrder'
import Popup from '@/components/Popup'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'

const props = defineProps<{
  preview: SpotOrderPreview | null
  loading: boolean
}>()

const emit = defineEmits<{
  confirm: []
  cancel: []
}>()

const visible = defineModel<boolean>({ required: true })
const appStore = useAppStore()

function handleCancel() {
  if (!props.loading) emit('cancel')
}
</script>

<template>
  <Popup
    v-model="visible"
    :header="false"
    position="bottom"
    :z-index="202"
    :safe-area-inset-bottom="true"
    :close-on-click-modal="!props.loading"
    @click-modal="handleCancel"
  >
    <view v-if="preview" class="spot-order-confirm">
      <view class="spot-order-confirm__header">
        <text class="text-body-3b color-text-950">
          {{ $t('user.tradeDialogConfirmOrderTitle') }}
        </text>
        <view
          class="spot-order-confirm__close"
          :class="props.loading && 'spot-order-confirm__close--disabled'"
          @click="handleCancel"
        >
          <SvgIcon icon="Delete1" size="48" :color="appStore.semanticColor.icon['950']" />
        </view>
      </view>

      <view class="spot-order-confirm__symbol-row">
        <text class="text-body-3b color-text-950">
          {{ preview.symbol }}
        </text>
        <view
          class="spot-order-confirm__side-tag text-caption-1"
          :class="preview.side === 'buy'
            ? 'spot-order-confirm__side-tag--buy'
            : 'spot-order-confirm__side-tag--sell'"
        >
          {{ preview.sideLabel }}
        </view>
      </view>

      <view class="spot-order-confirm__summary text-caption-1">
        <view class="spot-order-confirm__summary-row">
          <text class="color-text-500">
            {{ $t('user.tradeDialogConfirmOrderPrice') }}
          </text>
          <text class="color-text-950">
            {{ preview.priceDisplay }}
          </text>
        </view>
        <view class="spot-order-confirm__summary-row">
          <text class="color-text-500">
            {{ $t('user.tradeDialogConfirmQuantity') }}
          </text>
          <text class="color-text-950">
            {{ preview.quantityDisplay }}
          </text>
        </view>
        <view class="spot-order-confirm__summary-row">
          <text class="color-text-500">
            {{ $t('mock.total') }}
          </text>
          <text class="color-text-950">
            {{ preview.amountDisplay }}
          </text>
        </view>
        <view v-if="preview.takeProfitDisplay" class="spot-order-confirm__summary-row">
          <text class="color-text-500">
            {{ $t('mock.takeProfit') }}
          </text>
          <text class="color-text-950">
            {{ preview.takeProfitDisplay }}
          </text>
        </view>
        <view v-if="preview.stopLossDisplay" class="spot-order-confirm__summary-row">
          <text class="color-text-500">
            {{ $t('mock.stopLoss') }}
          </text>
          <text class="color-text-950">
            {{ preview.stopLossDisplay }}
          </text>
        </view>
        <view class="spot-order-confirm__summary-row">
          <text class="color-text-500">
            {{ $t('user.tradeApiOrderType') }}
          </text>
          <text class="color-text-950">
            {{ preview.orderTypeLabel }}
          </text>
        </view>
      </view>

      <wd-button class="spot-order-confirm__submit" block :loading="loading" @click="emit('confirm')">
        {{ $t('common.confirm') }}
      </wd-button>
    </view>
  </Popup>
</template>

<style scoped lang="less">
.spot-order-confirm {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 32rpx;
  width: 100%;
  padding: 32rpx;
  background: var(--v-bg-000);
}

.spot-order-confirm__header,
.spot-order-confirm__symbol-row,
.spot-order-confirm__summary-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.spot-order-confirm__close {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48rpx;
  height: 48rpx;
}

.spot-order-confirm__close--disabled {
  opacity: 0.4;
}

.spot-order-confirm__symbol-row {
  justify-content: flex-start;
  gap: 32rpx;
}

.spot-order-confirm__side-tag {
  padding: 4rpx 8rpx;
}

.spot-order-confirm__side-tag--buy {
  color: var(--v-state-success-500);
  background: var(--v-state-success-50);
}

.spot-order-confirm__side-tag--sell {
  color: var(--v-state-error-500);
  background: var(--v-state-error-50);
}

.spot-order-confirm__summary {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.spot-order-confirm__summary-row {
  gap: 32rpx;
}

.spot-order-confirm__submit {
  height: 64rpx;
}
</style>
