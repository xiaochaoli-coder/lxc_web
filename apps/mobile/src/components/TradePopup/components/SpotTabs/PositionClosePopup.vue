<script setup lang="ts">
import type { FuturesTokenPositionItem } from '@valulu/api/tradeApi'
import { api_verifyTradePassword } from '@valulu/api/tradeApi'
import { api_placeFuturesOrder } from '@valulu/api/tradeOrder'
import InputDigitThousandth from '@/components/InputDigitThousandth'
import Popup from '@/components/Popup'
import SvgIcon from '@/components/SvgIcon'
import { useWotToast } from '@/hooks/useWotMessage'
import { useAppStore } from '@/stores/app'
import { $b } from '@/utils'
import {
  hasValidTradePasswordToken,
  loadTradePasswordStatus,
  setTradePasswordToken,
  tradeState
} from '../../tradeState'
import { resolveFuturesOrderPreview } from '../../utils/futuresOrder'
import PercentScale from '../PercentScale.vue'
import TradePasswordPopup from '../TradePasswordPopup.vue'
import {
  formatCurrentPositionLiquidationPrice,
  formatCurrentPositionPrice
} from './utils'

const props = defineProps<{
  position: FuturesTokenPositionItem
  credentialId: string
  vsTokenId?: number | string
}>()

const emit = defineEmits<{
  success: []
}>()

const visible = defineModel<boolean>({ required: true })
const appStore = useAppStore()
const toast = useWotToast()
const tradePasswordVisible = ref(false)
const submitting = ref(false)
const closePrice = ref('')
const closeQuantity = ref('')
const closePercent = ref(0)

const closeButtonLabel = computed(() =>
  props.position.holdSide === 'long'
    ? $t('user.tradeDialogCloseLong')
    : $t('user.tradeDialogCloseShort')
)
const marginModeLabel = computed(() =>
  props.position.marginMode === 'crossed'
    ? $t('user.tradeDialogMarginCross')
    : $t('user.tradeDialogMarginIsolated')
)
const leverageLabel = computed(() =>
  props.position.leverage > 0 ? `${props.position.leverage}x` : '--'
)
const baseCoin = computed(() => {
  const currentSymbol = tradeState.futuresSymbol
  if (currentSymbol?.symbol === props.position.symbol) return currentSymbol.baseCoin
  return props.position.symbol.replace(/USDT$/, '')
})
const quoteCoin = computed(() => {
  const currentSymbol = tradeState.futuresSymbol
  return currentSymbol?.symbol === props.position.symbol
    ? currentSymbol.quoteCoin
    : 'USDT'
})
const pricePrecision = computed(() => props.position.pricePrecision ?? 8)
const quantityPrecision = computed(() => props.position.quantityPrecision ?? 8)
const closeDisabled = computed(() => submitting.value || !props.credentialId)

function formatNumber(value: string | null | undefined) {
  const decimal = $b(value)
  return decimal.isFinite() ? decimal.toFormat(4) : '--'
}

function truncate(value: string, precision: number) {
  const decimal = $b(value)
  if (!decimal.isFinite()) return ''

  const truncated = decimal.decimalPlaces(precision, 1).toFixed()
  return truncated.includes('.')
    ? truncated.replace(/0+$/, '').replace(/\.$/, '')
    : truncated
}

function syncCloseQuantity(percent: number) {
  closePercent.value = percent
  const available = $b(props.position.available)
  closeQuantity.value = available.isFinite() && available.gt(0)
    ? truncate(available.times(percent).div(100).toFixed(), quantityPrecision.value)
    : ''
}

function handleCloseQuantityInput(value: string) {
  closeQuantity.value = value
  const available = $b(props.position.available)
  const quantity = $b(value)
  closePercent.value = available.isFinite() && available.gt(0) && quantity.isFinite()
    ? Math.min(100, Math.max(0, quantity.div(available).times(100).toNumber()))
    : 0
}

function initializeForm() {
  closePrice.value = truncate(props.position.markPrice, pricePrecision.value)
  syncCloseQuantity(100)
}

function buildCloseOrder() {
  const productType = tradeState.futuresSymbol?.productType
  if (!productType) return null

  return resolveFuturesOrderPreview({
    symbol: props.position.symbol,
    credentialId: props.credentialId,
    baseCoin: baseCoin.value,
    quoteCoin: quoteCoin.value,
    productType,
    action: props.position.holdSide === 'long' ? 'close-long' : 'close-short',
    orderType: 'limit',
    marginMode: props.position.marginMode === 'crossed' ? 'cross' : 'isolated',
    leverage: props.position.leverage,
    price: closePrice.value,
    currentPrice: props.position.markPrice,
    quantity: closeQuantity.value,
    closeAvailable: props.position.available,
    liqPrice: props.position.liquidationPrice,
    pricePrecision: pricePrecision.value,
    quantityPrecision: quantityPrecision.value
  })
}

async function submitCloseOrder(tradePasswordToken?: string) {
  const preview = buildCloseOrder()
  if (!preview) {
    toast?.warning($t('user.operationFailed'))
    return
  }

  submitting.value = true
  try {
    await api_placeFuturesOrder({
      ...preview.request,
      ...(tradePasswordToken ? { tradePasswordToken } : {})
    })
    visible.value = false
    tradePasswordVisible.value = false
    toast?.success($t('user.tradeOrderPlaceSuccess'))
    emit('success')
  } catch {
    // The global Alova handler provides server error feedback.
  } finally {
    submitting.value = false
  }
}

async function handleCloseConfirm() {
  if (!buildCloseOrder()) {
    toast?.warning($t('user.operationFailed'))
    return
  }

  const passwordStatus = await loadTradePasswordStatus()
  if (!passwordStatus) return
  if (!tradeState.tradePasswordSet) {
    await submitCloseOrder()
    return
  }
  if (tradeState.tradePasswordStatus === 0) {
    toast?.warning($t('user.tradePasswordDisabled'))
    return
  }
  if (hasValidTradePasswordToken()) {
    await submitCloseOrder(tradeState.tradePasswordToken!)
    return
  }

  tradePasswordVisible.value = true
}

async function handleTradePasswordConfirm(password: string) {
  submitting.value = true
  try {
    const result = await api_verifyTradePassword({ password })
    const token = typeof result === 'string' ? result : result.tradePasswordToken || result.token
    if (!token) return

    const expireSeconds = typeof result === 'string' ? 300 : result.expireSeconds || result.expireInSeconds || 300
    setTradePasswordToken(token, expireSeconds)
    await submitCloseOrder(token)
  } finally {
    if (tradePasswordVisible.value) submitting.value = false
  }
}

watch(visible, value => {
  if (value) initializeForm()
})
</script>

<template>
  <Popup
    v-model="visible"
    :header="false"
    position="bottom"
    :z-index="202"
    :safe-area-inset-bottom="true"
    :close-on-click-modal="!submitting"
  >
    <view class="position-close-popup">
      <view class="position-close-popup__header">
        <text class="text-body-3b color-text-950">
          {{ closeButtonLabel }}
        </text>
        <view
          class="position-close-popup__close"
          :class="submitting && 'position-close-popup__close--disabled'"
          @click="!submitting && (visible = false)"
        >
          <SvgIcon icon="Delete1" size="48" :color="appStore.semanticColor.icon['950']" />
        </view>
      </view>

      <view class="position-close-popup__symbol-row">
        <text class="text-body-3b color-text-950">
          {{ position.symbol }}
        </text>
        <text class="position-close-popup__tag text-caption-1">
          {{ $t('user.tradeDialogConfirmSummaryContract') }}
        </text>
        <text class="position-close-popup__tag text-caption-1">
          {{ marginModeLabel }}
        </text>
        <text class="position-close-popup__tag position-close-popup__tag--side text-caption-1">
          {{ closeButtonLabel }}
        </text>
        <text class="position-close-popup__tag position-close-popup__tag--side text-caption-1">
          {{ leverageLabel }}
        </text>
      </view>

      <view class="position-close-popup__price-row text-caption-1">
        <text class="color-text-500">
          {{ $t('token.contractPositionMarkPrice') }}
        </text>
        <text class="color-text-950">
          {{ formatCurrentPositionPrice(position.markPrice) }} {{ quoteCoin }}
        </text>
      </view>
      <view class="position-close-popup__price-row text-caption-1">
        <text class="color-text-500">
          {{ $t('token.contractPositionAvgPrice') }}
        </text>
        <text class="color-text-950">
          {{ formatCurrentPositionPrice(position.averageOpenPrice) }} {{ quoteCoin }}
        </text>
      </view>

      <InputDigitThousandth
        v-model="closePrice"
        class="position-close-popup__input"
        :placeholder="$t('user.tradeApiQuickClosePrice')"
        :suffix-text="quoteCoin"
        :disabled="submitting"
      />
      <InputDigitThousandth
        v-model="closeQuantity"
        class="position-close-popup__input"
        :placeholder="$t('user.tradeApiQuickCloseQuantity')"
        :suffix-text="baseCoin"
        :disabled="submitting"
        @input="handleCloseQuantityInput($event.value)"
      />
      <PercentScale
        v-model="closePercent"
        :disabled="submitting"
        @update:model-value="syncCloseQuantity"
      />

      <view class="position-close-popup__summary text-caption-1">
        <view class="position-close-popup__summary-row">
          <text class="color-text-500">
            {{ $t('token.contractPositionMargin') }}
          </text>
          <text class="color-text-950">
            {{ formatNumber(position.margin) }} {{ quoteCoin }}
          </text>
        </view>
        <view class="position-close-popup__summary-row">
          <text class="color-text-500">
            {{ $t('user.tradeApiOrderFee') }}
          </text>
          <text class="color-text-950">
            --
          </text>
        </view>
        <view class="position-close-popup__summary-row">
          <text class="color-text-500">
            {{ $t('token.contractPositionLiquidationPrice') }}
          </text>
          <text class="color-text-950">
            {{ formatCurrentPositionLiquidationPrice(position.liquidationPrice) }} {{ quoteCoin }}
          </text>
        </view>
      </view>

      <wd-button block :loading="submitting" :disabled="closeDisabled" @click="handleCloseConfirm">
        {{ $t('common.confirm') }}
      </wd-button>
    </view>
  </Popup>
  <TradePasswordPopup
    v-model="tradePasswordVisible"
    :loading="submitting"
    @confirm="handleTradePasswordConfirm"
    @cancel="tradePasswordVisible = false"
  />
</template>

<style scoped lang="less">
.position-close-popup {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
  box-sizing: border-box;
  width: 100%;
  padding: 32rpx;
  background: var(--v-bg-000);

  &__header,
  &__symbol-row,
  &__price-row,
  &__summary-row {
    display: flex;
    align-items: center;
  }

  &__header,
  &__price-row,
  &__summary-row {
    justify-content: space-between;
  }

  &__close {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 48rpx;
    height: 48rpx;

    &--disabled {
      opacity: 0.4;
    }
  }

  &__symbol-row {
    flex-wrap: wrap;
    gap: 16rpx;
  }

  &__tag {
    padding: 2rpx 10rpx;
    color: var(--v-text-950);
    background: var(--v-bg-100);

    &--side {
      color: var(--v-state-error-500);
      background: var(--v-state-error-50);
    }
  }

  &__input {
    height: 72rpx;
    border: 1rpx solid var(--v-border-200);
  }

  &__summary {
    display: flex;
    flex-direction: column;
    gap: 16rpx;
  }
}
</style>
