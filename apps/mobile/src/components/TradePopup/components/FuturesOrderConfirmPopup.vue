<script setup lang="ts">
import type { FuturesOrderPreview } from '../utils/futuresOrder'
import Popup from '@/components/Popup'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'

const props = defineProps<{
  preview: FuturesOrderPreview | null
  loading: boolean
}>()

const emit = defineEmits<{
  confirm: []
  cancel: []
}>()

const visible = defineModel<boolean>({ required: true })
const appStore = useAppStore()
const isLongAction = computed(() => props.preview?.action.endsWith('long'))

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
    <view v-if="preview" class="futures-order-confirm">
      <view class="futures-order-confirm__header">
        <text class="text-body-3b color-text-950">
          {{ $t('user.tradeDialogConfirmOrderTitle') }}
        </text>
        <view
          class="futures-order-confirm__close"
          :class="props.loading && 'futures-order-confirm__close--disabled'"
          @click="handleCancel"
        >
          <SvgIcon icon="Delete1" size="48" :color="appStore.semanticColor.icon['950']" />
        </view>
      </view>

      <view class="futures-order-confirm__symbol-row">
        <text class="text-body-3b color-text-950">
          {{ preview.symbol }}
        </text>
        <view
          class="futures-order-confirm__action-tag text-caption-1"
          :class="isLongAction
            ? 'futures-order-confirm__action-tag--long'
            : 'futures-order-confirm__action-tag--short'"
        >
          {{ preview.actionLabel }}
        </view>
      </view>
      <text class="futures-order-confirm__meta text-caption-2 color-text-500">
        {{ preview.marginModeLabel }} · {{ preview.actionLabel }} · {{ preview.leverageLabel }}
      </text>

      <view class="futures-order-confirm__summary text-caption-1">
        <view class="futures-order-confirm__summary-row">
          <text class="color-text-500">
            {{ $t('user.tradeDialogConfirmOrderPrice') }}
          </text>
          <text class="color-text-950">
            {{ preview.priceDisplay }}
          </text>
        </view>
        <view class="futures-order-confirm__summary-row">
          <text class="color-text-500">
            {{ $t('user.tradeDialogConfirmCurrentPrice') }}
          </text>
          <text class="color-text-950">
            {{ preview.currentPriceDisplay }}
          </text>
        </view>
        <view class="futures-order-confirm__summary-row">
          <text class="color-text-500">
            {{ $t('user.tradeDialogConfirmQuantity') }}
          </text>
          <text class="color-text-950">
            {{ preview.quantityDisplay }}
          </text>
        </view>
        <view v-if="preview.marginDisplay" class="futures-order-confirm__summary-row">
          <text class="color-text-500">
            {{ $t('user.tradeDialogMargin') }}
          </text>
          <text class="color-text-950">
            {{ preview.marginDisplay }}
          </text>
        </view>
        <view class="futures-order-confirm__summary-row">
          <text class="color-text-500">
            {{ $t('user.tradeDialogConfirmLiquidationPrice') }}
          </text>
          <text class="color-text-950">
            {{ preview.liqPriceDisplay }}
          </text>
        </view>
        <view v-if="preview.takeProfitDisplay" class="futures-order-confirm__summary-row">
          <text class="color-text-500">
            {{ $t('mock.takeProfit') }}
          </text>
          <text class="color-text-950">
            {{ preview.takeProfitDisplay }}
          </text>
        </view>
        <view v-if="preview.stopLossDisplay" class="futures-order-confirm__summary-row">
          <text class="color-text-500">
            {{ $t('mock.stopLoss') }}
          </text>
          <text class="color-text-950">
            {{ preview.stopLossDisplay }}
          </text>
        </view>
      </view>

      <wd-button class="futures-order-confirm__submit" block :loading="loading" @click="emit('confirm')">
        {{ $t('common.confirm') }}
      </wd-button>
    </view>
  </Popup>
</template>

<style scoped lang="less">
.futures-order-confirm {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 32rpx;
  width: 100%;
  padding: 32rpx;
  background: var(--v-bg-000);
}

.futures-order-confirm__header,
.futures-order-confirm__symbol-row,
.futures-order-confirm__summary-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.futures-order-confirm__close {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48rpx;
  height: 48rpx;
}

.futures-order-confirm__close--disabled {
  opacity: 0.4;
}

.futures-order-confirm__symbol-row {
  justify-content: flex-start;
  gap: 32rpx;
}

.futures-order-confirm__meta {
  margin-top: -16rpx;
}

.futures-order-confirm__action-tag {
  padding: 4rpx 8rpx;
}

.futures-order-confirm__action-tag--long {
  color: var(--v-state-success-500);
  background: var(--v-state-success-50);
}

.futures-order-confirm__action-tag--short {
  color: var(--v-state-error-500);
  background: var(--v-state-error-50);
}

.futures-order-confirm__summary {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.futures-order-confirm__summary-row {
  gap: 32rpx;
}

.futures-order-confirm__submit {
  height: 64rpx;
}
</style>
