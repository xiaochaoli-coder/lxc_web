<script setup lang="ts">
import type { FuturesTokenPositionItem } from '@valulu/api/tradeApi'
import type { FuturesPlaceOrderParams, PlaceOrderResult } from '@valulu/api/tradeOrder'
import type { ContractSubmitDirection } from '../../components/TradeDialog/types'
import { api_placeFuturesOrder } from '@valulu/api/tradeOrder'
import { MessagePlugin } from 'tdesign-vue-next'
import { formatThousandth } from '@/utils'
import {
  TRADE_DIALOG_FORCE,
  TRADE_DIALOG_FUTURES_PRODUCT_TYPE,
  TRADE_DIALOG_MARGIN_COIN,
  TRADE_DIALOG_QUOTE_SYMBOL
} from '../../components/TradeDialog/config'
import PercentScale from '../../components/TradeDialog/PercentScale.vue'

type CloseOrderPriceType = 'limit' | 'market'

const props = defineProps<{
  position: FuturesTokenPositionItem
  credentialId: string
  displaySymbol: string
  pricePrecision: number
  quantityPrecision: number
  priceStep: string
  quantityStep: string
  requiresTradePassword: boolean
  getTradePasswordToken: () => Promise<string>
}>()

const emit = defineEmits<{
  success: [payload: PlaceOrderResult]
  submitting: [value: boolean]
}>()

const visible = ref(false)
const orderPriceType = ref<CloseOrderPriceType>('limit')
const priceInputValue = ref<number | undefined>()
const quantityInputValue = ref<number | undefined>()
const percent = ref(100)
const submitting = ref(false)
const percentMarks = [0, 25, 50, 75, 100]

const totalQuantity = computed(() => $b(props.position.total || 0))
const closeableQuantity = computed(() => $b(props.position.available || 0))
const maxQuantity = closeableQuantity
const maxQuantityNumber = computed(() => maxQuantity.value.toNumber())
const entrustedQuantity = computed(() => {
  const quantity = totalQuantity.value.minus(closeableQuantity.value)
  return quantity.isNaN() || quantity.lt(0) ? '' : quantity.toString()
})
const quantityInputStep = computed(() => $b(props.quantityStep).toNumber())
const priceInputStep = computed(() => $b(props.priceStep).toNumber())
const closeDirection = computed<ContractSubmitDirection>(() =>
  props.position.holdSide === 'long' ? 'closeLong' : 'closeShort'
)
const directionLabel = computed(() =>
  closeDirection.value === 'closeLong'
    ? $t('user.tradeDialogCloseLong')
    : $t('user.tradeDialogCloseShort')
)
const directionClass = computed(() =>
  closeDirection.value === 'closeLong' ? 'color-state-success-500' : 'color-state-error-500'
)
const marginModeLabel = computed(() =>
  props.position.marginMode === 'crossed'
    ? $t('user.tradeDialogMarginCross')
    : $t('user.tradeDialogMarginIsolated')
)
const selectedQuantity = computed(() => normalizeQuantity(quantityInputValue.value))
const confirmDisabled = computed(() =>
  submitting.value
  || !$b(selectedQuantity.value).gt(0)
  || (orderPriceType.value === 'limit' && !isPositiveNumber(priceInputValue.value))
)

function isPositiveNumber(value: number | undefined) {
  return value !== undefined && !Number.isNaN(value) && $b(value).gt(0)
}

function normalizeQuantity(value: number | string | null | undefined) {
  const rawQuantity = $b(value ?? 0)
  if (rawQuantity.isNaN() || rawQuantity.lte(0) || maxQuantity.value.lte(0))
    return $b(0).toFixed(props.quantityPrecision)

  const boundedQuantity = rawQuantity
    .gt(maxQuantity.value)
    ? maxQuantity.value
    : rawQuantity
  const quantityStep = $b(props.quantityStep)
  const stepAlignedQuantity = quantityStep.gt(0)
    ? boundedQuantity.dividedBy(quantityStep).integerValue(1).multipliedBy(quantityStep)
    : boundedQuantity

  return stepAlignedQuantity
    .decimalPlaces(props.quantityPrecision, 1)
    .toFixed(props.quantityPrecision)
}

function quantityToNumber(value: string) {
  const quantity = $b(value)
  return quantity.isNaN() ? void 0 : quantity.toNumber()
}

function resolveQuantityFromPercent() {
  return maxQuantity.value
    .multipliedBy(percent.value)
    .dividedBy(100)
    .decimalPlaces(props.quantityPrecision, 1)
    .toFixed(props.quantityPrecision)
}

function resolvePercentFromQuantity(value: string) {
  if (maxQuantity.value.lte(0))
    return 0

  return $b(value)
    .dividedBy(maxQuantity.value)
    .multipliedBy(100)
    .toNumber()
}

function formatPrice(value: string | null | undefined) {
  if (!value || $b(value).isNaN())
    return '--'
  return $b(value).toPrice()
}

function formatQuantity(value: string | null | undefined) {
  if (!value || $b(value).isNaN())
    return '--'
  return $b(value).decimalPlaces(props.quantityPrecision, 1).toFormat()
}

function close() {
  visible.value = false
}

function open(nextOrderPriceType: CloseOrderPriceType) {
  orderPriceType.value = nextOrderPriceType
  percent.value = 100
  priceInputValue.value = quantityToNumber(props.position.markPrice || '')
  quantityInputValue.value = quantityToNumber(resolveQuantityFromPercent())
  visible.value = true
}

function handlePercentChange() {
  quantityInputValue.value = quantityToNumber(resolveQuantityFromPercent())
}

function handleQuantityBlur() {
  quantityInputValue.value = quantityToNumber(selectedQuantity.value)
}

function handlePriceBlur() {
  if (!isPositiveNumber(priceInputValue.value))
    return

  priceInputValue.value = $b(priceInputValue.value)
    .decimalPlaces(props.pricePrecision, 1)
    .toNumber()
}

function buildPayload(tradePasswordToken?: string): FuturesPlaceOrderParams {
  const isLimit = orderPriceType.value === 'limit'

  return {
    symbol: props.position.symbol,
    credentialId: props.credentialId || void 0,
    side: closeDirection.value === 'closeLong' ? 2 : 1,
    tradeSide: 'close',
    orderType: isLimit ? 1 : 2,
    price: isLimit ? `${priceInputValue.value}` : void 0,
    size: selectedQuantity.value,
    productType: TRADE_DIALOG_FUTURES_PRODUCT_TYPE,
    marginMode: props.position.marginMode,
    marginCoin: TRADE_DIALOG_MARGIN_COIN,
    leverage: props.position.leverage || void 0,
    force: TRADE_DIALOG_FORCE,
    tradePasswordToken
  }
}

async function handleConfirm() {
  if (confirmDisabled.value)
    return

  try {
    submitting.value = true
    emit('submitting', true)
    const tradePasswordToken = await props.getTradePasswordToken()
    if (props.requiresTradePassword && !tradePasswordToken)
      return

    const result = await api_placeFuturesOrder(buildPayload(tradePasswordToken || void 0))
    MessagePlugin.success($t('user.tradeOrderPlaceSuccess')).then()
    emit('success', result)
    close()
  } finally {
    submitting.value = false
    emit('submitting', false)
  }
}

watch(quantityInputValue, () => {
  if (!visible.value)
    return
  percent.value = resolvePercentFromQuantity(selectedQuantity.value)
})

defineExpose({ open, close })
</script>

<template>
  <t-dialog
    v-model:visible="visible"
    :header="$t('user.tradeDialogPositionClose')"
    :cancel-btn="null"
    :confirm-btn="null"
    width="480px"
    placement="center"
    attach="body"
    destroy-on-close
    @close="close"
  >
    <t-tabs v-model="orderPriceType" class="contract-position-close-dialog__tabs">
      <t-tab-panel value="limit" :label="$t('user.tradeApiLimitCloseTab')" />
      <t-tab-panel value="market" :label="$t('user.tradeApiMarketCloseTab')" />
    </t-tabs>

    <div class="contract-position-close-dialog">
      <p class="m-0 text-body-3b color-text-950">
        {{ position.symbol }} · {{ marginModeLabel }} ·
        <span :class="directionClass">{{ directionLabel }} · {{ position.leverage || 1 }}x</span>
      </p>

      <div class="mt-12px grid grid-cols-2 gap-y-8px text-body-3">
        <span class="color-text-500">{{ $t('user.tradeApiReverseCurrentPrice') }}</span>
        <span class="text-right color-text-950">{{ formatPrice(position.markPrice) }} {{ TRADE_DIALOG_QUOTE_SYMBOL }}</span>
        <span class="color-text-500">{{ $t('user.tradeApiClosePositionOpenPrice') }}</span>
        <span class="text-right color-text-950">{{ formatPrice(position.averageOpenPrice) }} {{ TRADE_DIALOG_QUOTE_SYMBOL }}</span>
        <span class="color-text-500">{{ $t('user.tradeApiClosePositionHolding') }}</span>
        <span class="text-right color-text-950">{{ formatQuantity(position.total) }} {{ displaySymbol }}</span>
        <span class="color-text-500">{{ $t('user.tradeApiClosePositionEntrusted') }}</span>
        <span class="text-right color-text-950">{{ formatQuantity(entrustedQuantity) }} {{ displaySymbol }}</span>
        <span class="color-text-500">{{ $t('user.tradeApiFuturesCloseableAmount') }}</span>
        <span class="text-right color-text-950">{{ formatQuantity(closeableQuantity) }} {{ displaySymbol }}</span>
      </div>

      <t-input-number
        v-if="orderPriceType === 'limit'"
        v-model="priceInputValue"
        class="contract-position-close-dialog__input contract-position-close-dialog__price-input"
        theme="normal"
        align="right"
        :min="0"
        :step="priceInputStep"
        :decimal-places="pricePrecision"
        :format="formatThousandth"
        @blur="handlePriceBlur"
      >
        <template #label>
          <span>{{ $t('user.tradeApiQuickClosePrice') }}</span>
        </template>
        <template #suffix>
          <span>{{ TRADE_DIALOG_QUOTE_SYMBOL }}</span>
        </template>
      </t-input-number>

      <t-input-number
        v-model="quantityInputValue"
        class="contract-position-close-dialog__input contract-position-close-dialog__quantity-input"
        theme="normal"
        align="right"
        :min="0"
        :max="maxQuantityNumber"
        :step="quantityInputStep"
        :decimal-places="quantityPrecision"
        :format="formatThousandth"
        @blur="handleQuantityBlur"
      >
        <template #label>
          <span>{{ $t('user.tradeApiQuickCloseQuantity') }}</span>
        </template>
        <template #suffix>
          <span>{{ displaySymbol }}</span>
        </template>
      </t-input-number>

      <PercentScale v-model="percent" class="mt-12px" :marks="percentMarks" @change="handlePercentChange" />
    </div>

    <template #footer>
      <div class="flex w-full justify-end gap-12px">
        <t-button variant="outline" theme="default" @click="close">
          {{ $t('common.cancel') }}
        </t-button>
        <t-button theme="primary" :loading="submitting" :disabled="confirmDisabled" @click="handleConfirm">
          {{ $t('common.confirm') }}
        </t-button>
      </div>
    </template>
  </t-dialog>
</template>

<style scoped lang="less">
.contract-position-close-dialog__tabs {
  :deep(.t-tabs__nav) {
    margin-bottom: 16px;
  }
}

.contract-position-close-dialog__input {
  display: block;
  width: 100%;
}

.contract-position-close-dialog__price-input {
  margin-top: 16px;
}

.contract-position-close-dialog__quantity-input {
  margin-top: 12px;
}
</style>
