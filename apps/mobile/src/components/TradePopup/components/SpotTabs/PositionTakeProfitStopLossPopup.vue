<script setup lang="ts">
import type { FuturesTokenPositionItem } from '@valulu/api/tradeApi'
import type { FuturesPlaceTpslParams } from '@valulu/api/tradeOrder'
import { api_verifyTradePassword } from '@valulu/api/tradeApi'
import { api_placeFuturesTpsl } from '@valulu/api/tradeOrder'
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
import PercentScale from '../PercentScale.vue'
import TradePasswordPopup from '../TradePasswordPopup.vue'
import { formatCurrentPositionLiquidationPrice, formatCurrentPositionPrice } from './utils'

type PositionTab = 'full' | 'partial'

interface FullPositionForm {
  takeProfitPrice: string
  stopLossPrice: string
}

interface PartialPositionForm {
  takeProfitPrice: string
  takeProfitSize: string
  takeProfitPercent: number
  stopLossPrice: string
  stopLossSize: string
  stopLossPercent: number
}

const props = defineProps<{
  position: FuturesTokenPositionItem
  credentialId: string
  vsTokenId?: number | string
}>()

const emit = defineEmits<{ success: [] }>()

const visible = defineModel<boolean>({ required: true })
const appStore = useAppStore()
const toast = useWotToast()
const activeTab = ref<PositionTab>('full')
const tradePasswordVisible = ref(false)
const submitting = ref(false)
const fullForm = ref<FullPositionForm>(createFullForm())
const partialForm = ref<PartialPositionForm>(createPartialForm())

const marginModeLabel = computed(() =>
  props.position.marginMode === 'crossed'
    ? $t('user.tradeDialogMarginCross')
    : $t('user.tradeDialogMarginIsolated')
)
const sideLabel = computed(() =>
  props.position.holdSide === 'long'
    ? $t('user.tradeApiPositionLong')
    : $t('user.tradeApiPositionShort')
)
const positionSideClass = computed(() =>
  props.position.holdSide === 'long'
    ? 'position-tpsl-popup__tag--long'
    : 'position-tpsl-popup__tag--short'
)
const leverageLabel = computed(() =>
  props.position.leverage > 0 ? `${props.position.leverage}x` : '--'
)
const quoteCoin = computed(() => {
  const currentSymbol = tradeState.futuresSymbol
  return currentSymbol?.symbol === props.position.symbol ? currentSymbol.quoteCoin : 'USDT'
})
const baseCoin = computed(() => {
  const currentSymbol = tradeState.futuresSymbol
  if (currentSymbol?.symbol === props.position.symbol) return currentSymbol.baseCoin
  return props.position.symbol.replace(/USDT$/, '')
})
const pricePrecision = computed(() => props.position.pricePrecision)
const quantityPrecision = computed(() => props.position.quantityPrecision)
const submitDisabled = computed(() =>
  submitting.value
  || !props.credentialId
  || !$b(props.position.available).gt(0)
  || pricePrecision.value === null
  || quantityPrecision.value === null
)

function createFullForm(): FullPositionForm {
  return { takeProfitPrice: '', stopLossPrice: '' }
}

function createPartialForm(): PartialPositionForm {
  return {
    takeProfitPrice: '',
    takeProfitSize: '',
    takeProfitPercent: 0,
    stopLossPrice: '',
    stopLossSize: '',
    stopLossPercent: 0
  }
}

function formatNumber(value: string | null | undefined, precision = 4) {
  const decimal = $b(value)
  return decimal.isFinite() ? decimal.toFormat(precision) : '--'
}

function countDecimalPlaces(value: string) {
  return value.split('.')[1]?.replace(/0+$/, '').length ?? 0
}

function isPositive(value: string) {
  const decimal = $b(value)
  return decimal.isFinite() && decimal.gt(0)
}

function truncate(value: string, precision: number) {
  const decimal = $b(value)
  if (!decimal.isFinite()) return ''
  const result = decimal.decimalPlaces(precision, 1).toFixed()
  return result.includes('.') ? result.replace(/0+$/, '').replace(/\.$/, '') : result
}

function resetForm() {
  activeTab.value = 'full'
  fullForm.value = createFullForm()
  partialForm.value = createPartialForm()
}

function getValidationError() {
  if (pricePrecision.value === null || quantityPrecision.value === null) {
    return $t('user.tradeApiTpslPrecisionMissing')
  }

  const form = activeTab.value === 'full' ? fullForm.value : partialForm.value
  const takeProfitPrice = form.takeProfitPrice
  const stopLossPrice = form.stopLossPrice
  if (!takeProfitPrice && !stopLossPrice) return $t('user.tradeDialogTpslFillAtLeastOne')
  if (!isPositive(props.position.markPrice)) return $t('user.tradeDialogTpslReferencePriceUnavailable')

  const referencePrice = $b(props.position.markPrice)
  const isLong = props.position.holdSide === 'long'
  if (takeProfitPrice && !isPositive(takeProfitPrice)) return $t('user.tradeDialogTpslTakeProfitInvalid')
  if (stopLossPrice && !isPositive(stopLossPrice)) return $t('user.tradeDialogTpslStopLossInvalid')
  if (takeProfitPrice && countDecimalPlaces(takeProfitPrice) > pricePrecision.value!) {
    return $t('user.tradeApiQuickClosePricePrecisionError', { precision: pricePrecision.value })
  }
  if (stopLossPrice && countDecimalPlaces(stopLossPrice) > pricePrecision.value!) {
    return $t('user.tradeApiQuickClosePricePrecisionError', { precision: pricePrecision.value })
  }
  if (takeProfitPrice && (isLong ? $b(takeProfitPrice).lte(referencePrice) : $b(takeProfitPrice).gte(referencePrice))) {
    return isLong ? $t('user.tradeDialogTpslTakeProfitAbovePrice') : $t('user.tradeDialogTpslTakeProfitBelowPrice')
  }
  if (stopLossPrice && (isLong ? $b(stopLossPrice).gte(referencePrice) : $b(stopLossPrice).lte(referencePrice))) {
    return isLong ? $t('user.tradeDialogTpslStopLossBelowPrice') : $t('user.tradeDialogTpslStopLossAbovePrice')
  }

  if (activeTab.value === 'partial') {
    const partialValidation = validatePartialSize(takeProfitPrice, partialForm.value.takeProfitSize)
      || validatePartialSize(stopLossPrice, partialForm.value.stopLossSize)
    if (partialValidation) return partialValidation
  }
  return ''
}

function validatePartialSize(price: string, size: string) {
  if (!price && !size) return ''
  if (!price || !isPositive(size)) return $t('user.tradeDialogAmountRequired')
  if (countDecimalPlaces(size) > quantityPrecision.value!) {
    return $t('user.tradeApiQuickCloseQuantityPrecisionError', { precision: quantityPrecision.value })
  }
  if ($b(size).gt(props.position.available)) {
    return $t('user.tradeApiQuickCloseQuantityExceeded', {
      amount: formatNumber(props.position.available, quantityPrecision.value!),
      symbol: baseCoin.value
    })
  }
  return ''
}

function buildBasePayload(tradePasswordToken?: string): FuturesPlaceTpslParams | null {
  const productType = tradeState.futuresSymbol?.productType
  if (!productType) return null
  return {
    credentialId: props.credentialId,
    symbol: props.position.symbol,
    vsTokenId: props.vsTokenId,
    productType,
    marginCoin: quoteCoin.value,
    holdSide: props.position.holdSide,
    triggerType: 'mark_price',
    ...(tradePasswordToken ? { tradePasswordToken } : {})
  }
}

function buildPayloads(tradePasswordToken?: string) {
  const base = buildBasePayload(tradePasswordToken)
  if (!base) return []
  if (activeTab.value === 'full') {
    return [{
      ...base,
      tpslMode: 'FULL' as const,
      ...(fullForm.value.takeProfitPrice ? { takeProfitPrice: fullForm.value.takeProfitPrice } : {}),
      ...(fullForm.value.stopLossPrice ? { stopLossPrice: fullForm.value.stopLossPrice } : {})
    }]
  }

  const { takeProfitPrice, takeProfitSize, stopLossPrice, stopLossSize } = partialForm.value
  if (takeProfitPrice && stopLossPrice && takeProfitSize === stopLossSize) {
    return [{ ...base, tpslMode: 'PARTIAL' as const, size: takeProfitSize, takeProfitPrice, stopLossPrice }]
  }
  return [
    ...(takeProfitPrice ? [{ ...base, tpslMode: 'PARTIAL' as const, size: takeProfitSize, takeProfitPrice }] : []),
    ...(stopLossPrice ? [{ ...base, tpslMode: 'PARTIAL' as const, size: stopLossSize, stopLossPrice }] : [])
  ]
}

async function submit(tradePasswordToken?: string) {
  const payloads = buildPayloads(tradePasswordToken)
  if (!payloads.length) {
    toast?.warning($t('user.operationFailed'))
    return
  }

  submitting.value = true
  try {
    for (const payload of payloads) await api_placeFuturesTpsl(payload)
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

async function handleConfirm() {
  const validationError = getValidationError()
  if (validationError) {
    toast?.warning(validationError)
    return
  }
  const passwordStatus = await loadTradePasswordStatus()
  if (!passwordStatus) return
  if (!tradeState.tradePasswordSet) {
    await submit()
    return
  }
  if (tradeState.tradePasswordStatus === 0) {
    toast?.warning($t('user.tradePasswordDisabled'))
    return
  }
  if (hasValidTradePasswordToken()) {
    await submit(tradeState.tradePasswordToken!)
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
    await submit(token)
  } finally {
    if (tradePasswordVisible.value) submitting.value = false
  }
}

function updatePartialQuantity(side: 'takeProfit' | 'stopLoss', percent: number) {
  const quantity = truncate($b(props.position.available).times(percent).div(100).toFixed(), quantityPrecision.value ?? 0)
  if (side === 'takeProfit') {
    partialForm.value.takeProfitPercent = percent
    partialForm.value.takeProfitSize = quantity
  } else {
    partialForm.value.stopLossPercent = percent
    partialForm.value.stopLossSize = quantity
  }
}

function syncPartialPercent(side: 'takeProfit' | 'stopLoss', size: string) {
  const percent = $b(props.position.available).gt(0) && $b(size).isFinite()
    ? Math.min(100, Math.max(0, $b(size).div(props.position.available).times(100).toNumber()))
    : 0
  if (side === 'takeProfit') partialForm.value.takeProfitPercent = percent
  else partialForm.value.stopLossPercent = percent
}

watch(visible, value => {
  if (value) resetForm()
})
</script>

<template>
  <Popup v-model="visible" :header="false" position="bottom" :z-index="202" :safe-area-inset-bottom="true" :close-on-click-modal="!submitting">
    <view class="position-tpsl-popup">
      <view class="position-tpsl-popup__header">
        <text class="text-body-3b color-text-950">
          {{ $t('user.tradeApiTakeProfitStopLossTitle') }}
        </text>
        <view class="position-tpsl-popup__close" :class="submitting && 'position-tpsl-popup__close--disabled'" @click="!submitting && (visible = false)">
          <SvgIcon icon="Delete1" size="48" :color="appStore.semanticColor.icon['950']" />
        </view>
      </view>
      <view class="position-tpsl-popup__symbol-row">
        <text class="text-body-3b color-text-950">
          {{ position.symbol }}
        </text>
        <text class="position-tpsl-popup__tag text-caption-1">
          {{ marginModeLabel }}
        </text>
        <text
          class="position-tpsl-popup__tag text-caption-1"
          :class="positionSideClass"
        >
          {{ sideLabel }}
        </text>
        <text
          class="position-tpsl-popup__tag text-caption-1"
          :class="positionSideClass"
        >
          {{ leverageLabel }}
        </text>
      </view>
      <view class="position-tpsl-popup__summary text-caption-1">
        <view class="position-tpsl-popup__summary-row">
          <text class="color-text-500">
            {{ $t('user.tradeApiTpslLatestPrice') }}
          </text><text class="color-text-950">
            {{ formatCurrentPositionPrice(position.markPrice) }} {{ quoteCoin }}
          </text>
        </view>
        <view class="position-tpsl-popup__summary-row">
          <text class="color-text-500">
            {{ $t('user.tradeApiTpslMarkPrice') }}
          </text><text class="color-text-950">
            {{ formatCurrentPositionPrice(position.markPrice) }} {{ quoteCoin }}
          </text>
        </view>
        <view class="position-tpsl-popup__summary-row">
          <text class="color-text-500">
            {{ $t('user.tradeApiTpslAverageOpenPrice') }}
          </text><text class="color-text-950">
            {{ formatCurrentPositionPrice(position.averageOpenPrice) }} {{ quoteCoin }}
          </text>
        </view>
        <view class="position-tpsl-popup__summary-row">
          <text class="color-text-500">
            {{ $t('user.tradeApiTpslEstimatedLiquidationAvailable') }}
          </text><text class="color-text-950">
            {{ formatCurrentPositionLiquidationPrice(position.liquidationPrice) }} / {{ formatNumber(position.available, quantityPrecision ?? 4) }} {{ baseCoin }}
          </text>
        </view>
      </view>
      <view class="position-tpsl-popup__tabs text-body-3">
        <text :class="activeTab === 'full' ? 'is-active' : 'color-text-500'" @click="activeTab = 'full'">
          {{ $t('user.tradeApiTpslFullPosition') }}
        </text><text :class="activeTab === 'partial' ? 'is-active' : 'color-text-500'" @click="activeTab = 'partial'">
          {{ $t('user.tradeApiTpslPartialPosition') }}
        </text>
      </view>
      <view v-if="activeTab === 'full'" class="position-tpsl-popup__fields">
        <InputDigitThousandth v-model="fullForm.takeProfitPrice" class="position-tpsl-popup__input" :disabled="submitting" :placeholder="$t('user.tradeDialogTakeProfitTriggerPrice')" :suffix-text="quoteCoin" />
        <InputDigitThousandth v-model="fullForm.stopLossPrice" class="position-tpsl-popup__input" :disabled="submitting" :placeholder="$t('user.tradeDialogStopLossTriggerPrice')" :suffix-text="quoteCoin" />
      </view>
      <view v-else class="position-tpsl-popup__fields">
        <InputDigitThousandth v-model="partialForm.takeProfitPrice" class="position-tpsl-popup__input" :disabled="submitting" :placeholder="$t('user.tradeDialogTakeProfitTriggerPrice')" :suffix-text="quoteCoin" />
        <InputDigitThousandth v-model="partialForm.takeProfitSize" class="position-tpsl-popup__input" :disabled="submitting" :placeholder="$t('user.tradeApiTpslQuantity')" :suffix-text="baseCoin" @input="syncPartialPercent('takeProfit', $event.value)" />
        <PercentScale v-model="partialForm.takeProfitPercent" :disabled="submitting" @update:model-value="updatePartialQuantity('takeProfit', $event)" />
        <view class="position-tpsl-popup__available text-caption-1 color-text-500">
          <text>{{ $t('user.tradeApiTpslPositionQuantity') }}</text><text class="color-text-950">
            {{ formatNumber(position.available, quantityPrecision ?? 4) }} {{ baseCoin }}
          </text>
        </view>
        <InputDigitThousandth v-model="partialForm.stopLossPrice" class="position-tpsl-popup__input" :disabled="submitting" :placeholder="$t('user.tradeDialogStopLossTriggerPrice')" :suffix-text="quoteCoin" />
        <InputDigitThousandth v-model="partialForm.stopLossSize" class="position-tpsl-popup__input" :disabled="submitting" :placeholder="$t('user.tradeApiTpslQuantity')" :suffix-text="baseCoin" @input="syncPartialPercent('stopLoss', $event.value)" />
        <PercentScale v-model="partialForm.stopLossPercent" :disabled="submitting" @update:model-value="updatePartialQuantity('stopLoss', $event)" />
        <view class="position-tpsl-popup__available text-caption-1 color-text-500">
          <text>{{ $t('user.tradeApiTpslPositionQuantity') }}</text><text class="color-text-950">
            {{ formatNumber(position.available, quantityPrecision ?? 4) }} {{ baseCoin }}
          </text>
        </view>
      </view>
      <wd-button block :loading="submitting" :disabled="submitDisabled" @click="handleConfirm">
        {{ $t('common.confirm') }}
      </wd-button>
    </view>
  </Popup>
  <TradePasswordPopup v-model="tradePasswordVisible" :loading="submitting" @confirm="handleTradePasswordConfirm" @cancel="tradePasswordVisible = false" />
</template>

<style scoped lang="less">
.position-tpsl-popup {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
  box-sizing: border-box;
  width: 100%;
  padding: 32rpx;
  background: var(--v-bg-000);
  &__header,
  &__symbol-row,
  &__summary-row,
  &__available {
    display: flex;
    align-items: center;
  }
  &__header,
  &__summary-row,
  &__available {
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
    &--long {
      color: var(--v-state-success-500);
      background: var(--v-state-success-50);
    }

    &--short {
      color: var(--v-state-error-500);
      background: var(--v-state-error-50);
    }
  }
  &__summary,
  &__fields {
    display: flex;
    flex-direction: column;
    gap: 16rpx;
  }
  &__tabs {
    display: flex;
    gap: 40rpx;
    border-bottom: 1rpx solid var(--v-border-200);
  }
  &__tabs text {
    padding-bottom: 16rpx;
  }
  &__tabs .is-active {
    color: var(--v-text-950);
    border-bottom: 4rpx solid var(--v-bg-brand-1);
  }
  &__input {
    height: 72rpx;
    border: 1rpx solid var(--v-border-200);
  }
}
</style>
