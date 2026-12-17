<script setup lang="ts">
import type { FuturesTokenPositionItem } from '@valulu/api/tradeApi'
import type { FuturesPlaceTpslParams, FuturesPlaceTpslResult } from '@valulu/api/tradeOrder'
import { api_placeFuturesTpsl } from '@valulu/api/tradeOrder'
import { MessagePlugin } from 'tdesign-vue-next'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app.ts'
import {
  TRADE_DIALOG_FUTURES_PRODUCT_TYPE,
  TRADE_DIALOG_MARGIN_COIN,
  TRADE_DIALOG_QUOTE_SYMBOL
} from '../../components/TradeDialog/config'
import { validateTakeProfitStopLossOnSubmit } from '../../components/TradeDialog/tradeDialogHelpers'
import { formatPrice } from './contractPositionDisplayRules'
import {
  validateTpslSizeWithinAvailable,
  validateTpslValuePrecision
} from './contractPositionTpslPrecision'
import FullPositionTpSlPanel from './FullPositionTpSlPanel.vue'
import PartialPositionTpSlPanel from './PartialPositionTpSlPanel.vue'

type TakeProfitStopLossTab = 'full' | 'partial'

interface FullPositionTpSlFormState {
  takeProfitPrice: string
  takeProfitProfitRate: string
  stopLossPrice: string
  stopLossProfitRate: string
}

interface PartialPositionTpSlFormState {
  takeProfitPrice: string
  takeProfitProfitRate: string
  takeProfitSize: string
  takeProfitSizePercent: string
  stopLossPrice: string
  stopLossProfitRate: string
  stopLossSize: string
  stopLossSizePercent: string
}

const props = withDefaults(defineProps<{
  position: FuturesTokenPositionItem
  credentialId: string
  displaySymbol: string
  priceStep?: string
  pricePrecision?: number | null
  quantityStep?: string
  quantityPrecision?: number | null
  vsTokenId?: number | string
  getTradePasswordToken: () => Promise<string>
  requiresTradePassword: boolean
}>(), {
  priceStep: '0.01',
  pricePrecision: null,
  quantityStep: '0.0001',
  quantityPrecision: null
})

const emit = defineEmits<{
  success: [payload: FuturesPlaceTpslResult]
  completed: []
}>()

const appStore = useAppStore()
const visible = ref(false)
const activeTab = ref<TakeProfitStopLossTab>('full')
const submitting = ref(false)
const positionLeverage = computed(() => {
  if (props.position.marginMode === 'crossed')
    return props.position.leverage || 1

  return props.position.holdSide === 'long'
    ? props.position.longLeverage || 1
    : props.position.shortLeverage || 1
})
const fullPositionForm = ref<FullPositionTpSlFormState>(createFullPositionForm())
const partialPositionForm = ref<PartialPositionTpSlFormState>(createPartialPositionForm())

const displaySymbol = computed(() => {
  if (props.displaySymbol)
    return props.displaySymbol

  return props.position.symbol.replace(new RegExp(`${TRADE_DIALOG_QUOTE_SYMBOL}$`), '')
})

const referencePrice = computed(() => props.position.markPrice || '')
const fullPositionReferencePrice = computed(() => props.position.averageOpenPrice || '')
const pricePrecisionMissing = computed(() => props.pricePrecision === null)
const quantityPrecisionMissing = computed(() => props.quantityPrecision === null)
const priceInputPrecision = computed(() => props.pricePrecision ?? 0)
const quantityInputPrecision = computed(() => props.quantityPrecision ?? 0)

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

const sideClassName = computed(() =>
  props.position.holdSide === 'long'
    ? 'color-state-success-500'
    : 'color-state-error-500'
)

const availableDisplay = computed(() => {
  if (!props.position.available)
    return '--'

  if (props.quantityPrecision === null)
    return `${props.position.available} ${displaySymbol.value}`

  return `${$b(props.position.available).toFormat(props.quantityPrecision)} ${displaySymbol.value}`
})
const availableAmountDisplay = computed(() => {
  if (!props.position.available)
    return '--'

  if (props.quantityPrecision === null)
    return props.position.available

  return $b(props.position.available).toFormat(props.quantityPrecision)
})

const liquidationAvailableDisplay = computed(() => {
  const liquidationPriceValue = $b(props.position.liquidationPrice)
  const liquidationPrice = liquidationPriceValue.isNaN() || liquidationPriceValue.lte(0)
    ? '--'
    : formatPrice(props.position.liquidationPrice)
  return `${liquidationPrice} / ${availableDisplay.value}`
})

const infoRows = computed(() => [
  {
    label: $t('user.tradeApiTpslLatestPrice'),
    value: formatPriceWithQuote(props.position.markPrice)
  },
  {
    label: $t('user.tradeApiTpslAverageOpenPrice'),
    value: formatPriceWithQuote(props.position.averageOpenPrice)
  },
  {
    label: $t('user.tradeApiTpslMarkPrice'),
    value: formatPriceWithQuote(props.position.markPrice)
  },
  {
    label: $t('user.tradeApiTpslEstimatedLiquidationAvailable'),
    value: liquidationAvailableDisplay.value
  }
])

function createFullPositionForm(): FullPositionTpSlFormState {
  return {
    takeProfitPrice: '',
    takeProfitProfitRate: '',
    stopLossPrice: '',
    stopLossProfitRate: ''
  }
}

function createPartialPositionForm(): PartialPositionTpSlFormState {
  return {
    takeProfitPrice: '',
    takeProfitProfitRate: '',
    takeProfitSize: '',
    takeProfitSizePercent: '',
    stopLossPrice: '',
    stopLossProfitRate: '',
    stopLossSize: '',
    stopLossSizePercent: ''
  }
}

function formatPriceWithQuote(value: string | null | undefined) {
  const displayPrice = formatPrice(value)
  return displayPrice === '--' ? '--' : `${displayPrice} ${TRADE_DIALOG_QUOTE_SYMBOL}`
}

function open() {
  fullPositionForm.value = createFullPositionForm()
  partialPositionForm.value = createPartialPositionForm()
  activeTab.value = 'full'
  visible.value = true
}

function close() {
  visible.value = false
}

function getPrecisionValidationMessage(
  result: Exclude<ReturnType<typeof validateTpslValuePrecision>, true>,
  precisionType: 'price' | 'quantity'
) {
  if (result.type === 'missing')
    return $t('user.tradeApiTpslPrecisionMissing')

  return precisionType === 'price'
    ? $t('user.tradeApiQuickClosePricePrecisionError', { precision: result.precision })
    : $t('user.tradeApiQuickCloseQuantityPrecisionError', { precision: result.precision })
}

function validatePricePrecision(...values: string[]) {
  for (const value of values) {
    const validationResult = validateTpslValuePrecision(value, props.pricePrecision)
    if (validationResult !== true)
      return { message: getPrecisionValidationMessage(validationResult, 'price') }
  }

  return true
}

function validateQuantityPrecision(...values: string[]) {
  for (const value of values) {
    const validationResult = validateTpslValuePrecision(value, props.quantityPrecision)
    if (validationResult !== true)
      return { message: getPrecisionValidationMessage(validationResult, 'quantity') }
  }

  return true
}

async function handleConfirm() {
  if (activeTab.value === 'partial') {
    await handlePartialConfirm()
    return
  }

  const validationResult = validateTakeProfitStopLossOnSubmit({
    enabled: true,
    side: props.position.holdSide === 'short' ? 'short' : 'long',
    referencePrice: fullPositionReferencePrice.value,
    takeProfitTriggerPrice: fullPositionForm.value.takeProfitPrice,
    stopLossTriggerPrice: fullPositionForm.value.stopLossPrice
  })
  if (validationResult !== true) {
    MessagePlugin.error(validationResult.message).then()
    return
  }

  const precisionValidation = validatePricePrecision(
    fullPositionForm.value.takeProfitPrice,
    fullPositionForm.value.stopLossPrice
  )
  if (precisionValidation !== true) {
    MessagePlugin.error(precisionValidation.message).then()
    return
  }

  try {
    submitting.value = true
    const tradePasswordToken = await props.getTradePasswordToken()
    if (props.requiresTradePassword && !tradePasswordToken)
      return

    const result = await api_placeFuturesTpsl({
      credentialId: props.credentialId || void 0,
      symbol: props.position.symbol,
      vsTokenId: props.vsTokenId,
      productType: TRADE_DIALOG_FUTURES_PRODUCT_TYPE,
      marginCoin: TRADE_DIALOG_MARGIN_COIN,
      holdSide: props.position.holdSide === 'short' ? 'short' : 'long',
      tpslMode: 'FULL',
      takeProfitPrice: fullPositionForm.value.takeProfitPrice || void 0,
      stopLossPrice: fullPositionForm.value.stopLossPrice || void 0,
      triggerType: 'mark_price',
      tradePasswordToken: tradePasswordToken || void 0
    })

    MessagePlugin.success($t('user.tradeOrderPlaceSuccess')).then()
    emit('success', result)
    emit('completed')
    close()
  } finally {
    submitting.value = false
  }
}

function validatePartialSide(triggerPrice: string, size: string) {
  if (!triggerPrice && !size)
    return true

  if (!triggerPrice)
    return { message: $t('user.tradeDialogTpslFillAtLeastOne') }

  const sizeValidation = validateTpslSizeWithinAvailable(size, props.position.available)

  if (sizeValidation !== true && sizeValidation.type === 'invalid')
    return { message: $t('user.tradeDialogAmountRequired') }

  if (sizeValidation !== true && sizeValidation.type === 'exceeded') {
    return {
      message: $t('user.tradeApiQuickCloseQuantityExceeded', {
        amount: availableAmountDisplay.value,
        symbol: displaySymbol.value
      })
    }
  }

  return true
}

function buildPartialBasePayload(tradePasswordToken?: string): FuturesPlaceTpslParams {
  return {
    credentialId: props.credentialId || void 0,
    symbol: props.position.symbol,
    vsTokenId: props.vsTokenId,
    productType: TRADE_DIALOG_FUTURES_PRODUCT_TYPE,
    marginCoin: TRADE_DIALOG_MARGIN_COIN,
    holdSide: props.position.holdSide === 'short' ? 'short' : 'long',
    tpslMode: 'PARTIAL',
    triggerType: 'mark_price',
    tradePasswordToken: tradePasswordToken || void 0
  }
}

function buildPartialTpslPayloads(tradePasswordToken?: string) {
  const form = partialPositionForm.value
  const basePayload = buildPartialBasePayload(tradePasswordToken)
  const hasTakeProfit = Boolean(form.takeProfitPrice)
  const hasStopLoss = Boolean(form.stopLossPrice)

  if (hasTakeProfit && hasStopLoss && form.takeProfitSize === form.stopLossSize) {
    return [{
      ...basePayload,
      size: form.takeProfitSize,
      takeProfitPrice: form.takeProfitPrice,
      stopLossPrice: form.stopLossPrice
    }]
  }

  const payloads: FuturesPlaceTpslParams[] = []
  if (hasTakeProfit) {
    payloads.push({
      ...basePayload,
      size: form.takeProfitSize,
      takeProfitPrice: form.takeProfitPrice
    })
  }
  if (hasStopLoss) {
    payloads.push({
      ...basePayload,
      size: form.stopLossSize,
      stopLossPrice: form.stopLossPrice
    })
  }
  return payloads
}

async function handlePartialConfirm() {
  const form = partialPositionForm.value
  const validationResult = validateTakeProfitStopLossOnSubmit({
    enabled: true,
    side: props.position.holdSide === 'short' ? 'short' : 'long',
    referencePrice: fullPositionReferencePrice.value,
    takeProfitTriggerPrice: form.takeProfitPrice,
    stopLossTriggerPrice: form.stopLossPrice
  })
  if (validationResult !== true) {
    MessagePlugin.error(validationResult.message).then()
    return
  }

  const pricePrecisionValidation = validatePricePrecision(
    form.takeProfitPrice,
    form.stopLossPrice
  )
  if (pricePrecisionValidation !== true) {
    MessagePlugin.error(pricePrecisionValidation.message).then()
    return
  }

  const takeProfitValidation = validatePartialSide(form.takeProfitPrice, form.takeProfitSize)
  if (takeProfitValidation !== true) {
    MessagePlugin.error(takeProfitValidation.message).then()
    return
  }

  const stopLossValidation = validatePartialSide(form.stopLossPrice, form.stopLossSize)
  if (stopLossValidation !== true) {
    MessagePlugin.error(stopLossValidation.message).then()
    return
  }

  const quantityPrecisionValidation = validateQuantityPrecision(
    form.takeProfitSize,
    form.stopLossSize
  )
  if (quantityPrecisionValidation !== true) {
    MessagePlugin.error(quantityPrecisionValidation.message).then()
    return
  }

  try {
    submitting.value = true
    const tradePasswordToken = await props.getTradePasswordToken()
    if (props.requiresTradePassword && !tradePasswordToken)
      return

    const payloads = buildPartialTpslPayloads(tradePasswordToken || void 0)
    const results: FuturesPlaceTpslResult[] = []
    for (const payload of payloads)
      results.push(await api_placeFuturesTpsl(payload))

    MessagePlugin.success($t('user.tradeOrderPlaceSuccess')).then()
    results.forEach(result => emit('success', result))
    emit('completed')
    close()
  } finally {
    submitting.value = false
  }
}

defineExpose({
  open,
  close
})
</script>

<template>
  <t-dialog
    v-model:visible="visible"
    :header="$t('user.tradeApiTakeProfitStopLossTitle')"
    :cancel-btn="null"
    :confirm-btn="null"
    width="480px"
    placement="center"
    attach="body"
    :z-index="6100"
    destroy-on-close
    @close="close"
  >
    <template #closeBtn>
      <SvgIcon icon="Delete1" size="24" :color="appStore.semanticColor.icon['950']" />
    </template>

    <div>
      <p class="text-body-3 color-text-950">
        {{ position.symbol }} / {{ marginModeLabel }} /
        <span :class="sideClassName">{{ sideLabel }}</span>
        / {{ positionLeverage }}x
      </p>

      <div class="mt-20px grid grid-cols-2 gap-x-24px gap-y-12px">
        <div
          v-for="item in infoRows"
          :key="item.label"
          class="flex flex-col gap-4px"
        >
          <span class="text-caption-2 color-text-500">{{ item.label }}</span>
          <span class="text-caption-1 color-text-950">{{ item.value }}</span>
        </div>
      </div>

      <t-tabs v-model="activeTab" class="contract-position-tpsl-dialog__tabs">
        <t-tab-panel :label="$t('user.tradeApiTpslFullPosition')" value="full">
          <FullPositionTpSlPanel
            v-model="fullPositionForm"
            :side="position.holdSide === 'short' ? 'short' : 'long'"
            :reference-price="fullPositionReferencePrice"
            :leverage="positionLeverage"
            :quote-symbol="TRADE_DIALOG_QUOTE_SYMBOL"
            :display-symbol="displaySymbol"
            :available="position.available || ''"
            :price-step="priceStep"
            :price-precision="priceInputPrecision"
            :quantity-precision="quantityInputPrecision"
            :disabled="submitting || pricePrecisionMissing"
          />
        </t-tab-panel>
        <t-tab-panel :label="$t('user.tradeApiTpslPartialPosition')" value="partial">
          <PartialPositionTpSlPanel
            v-model="partialPositionForm"
            :side="position.holdSide === 'short' ? 'short' : 'long'"
            :reference-price="fullPositionReferencePrice"
            :leverage="positionLeverage"
            :quote-symbol="TRADE_DIALOG_QUOTE_SYMBOL"
            :display-symbol="displaySymbol"
            :available="position.available || ''"
            :available-display="availableDisplay"
            :price-step="priceStep"
            :price-precision="priceInputPrecision"
            :quantity-step="quantityStep"
            :quantity-precision="quantityInputPrecision"
            :disabled="submitting"
            :price-disabled="pricePrecisionMissing"
            :quantity-disabled="quantityPrecisionMissing"
          />
        </t-tab-panel>
      </t-tabs>
    </div>

    <template #footer>
      <div class="flex w-full justify-end gap-12px">
        <t-button variant="outline" theme="default" :disabled="submitting" @click="close">
          {{ $t('common.cancel') }}
        </t-button>
        <t-button theme="primary" :loading="submitting" :disabled="submitting" @click="handleConfirm">
          {{ $t('common.confirm') }}
        </t-button>
      </div>
    </template>
  </t-dialog>
</template>

<style scoped lang="less">
.contract-position-tpsl-dialog__tabs {
  :deep(.t-tabs__content) {
    overflow: visible;
    padding-top: 16px;
  }
}
</style>
