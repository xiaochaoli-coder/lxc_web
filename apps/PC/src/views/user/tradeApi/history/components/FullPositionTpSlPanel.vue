<script setup lang="ts">
import type { TakeProfitStopLossField, TakeProfitStopLossSide } from '../../components/TradeDialog/takeProfitStopLossCalculator'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'
import FormattedNumberInput from '../../components/TradeDialog/FormattedNumberInput.vue'
import PercentScale from '../../components/TradeDialog/PercentScale.vue'
import {
  calculateTpslEstimatedProfit,
  calculateTpslPriceFromProfitRate,
  calculateTpslProfitRateFromPrice
} from '../../components/TradeDialog/takeProfitStopLossCalculator'

interface FullPositionTpSlFormState {
  takeProfitPrice: string
  takeProfitProfitRate: string
  stopLossPrice: string
  stopLossProfitRate: string
}

const props = withDefaults(defineProps<{
  side: TakeProfitStopLossSide
  referencePrice: string
  leverage?: number
  quoteSymbol: string
  displaySymbol: string
  available: string
  priceStep?: string
  pricePrecision?: number
  quantityPrecision?: number
  disabled?: boolean
}>(), {
  priceStep: '0.01',
  pricePrecision: 2,
  quantityPrecision: 4,
  leverage: 1,
  disabled: false
})

const model = defineModel<FullPositionTpSlFormState>({ required: true })

const appStore = useAppStore()

const PROFIT_RATE_MARKS = [0, 50, 100, 150, 200]
const STOP_LOSS_RATE_MARKS = [0, 25, 50, 75, 100]
const PROFIT_RATE_MIN = 0
const PROFIT_RATE_MAX = 200
const STOP_LOSS_RATE_MAX = 100

const skipTakeProfitRateSync = ref(false)
const skipStopLossRateSync = ref(false)

function normalizeProfitRate(value: string | number, max = PROFIT_RATE_MAX) {
  if (value === '')
    return ''

  const valueBn = $b(value)
  if (valueBn.isNaN())
    return ''

  const clampedBn = $b(Math.min(max, Math.max(PROFIT_RATE_MIN, valueBn.toNumber())))
  return clampedBn
    .decimalPlaces(0, 4)
    .toFixed(0)
}

function calculatePrice(field: TakeProfitStopLossField, profitRate: string) {
  return calculateTpslPriceFromProfitRate({
    field,
    side: props.side,
    referencePrice: props.referencePrice,
    leverage: props.leverage,
    profitRate,
    pricePrecision: props.pricePrecision,
    allowZeroPrice: field === 'stopLoss'
  })
}

function calculateProfitRate(field: TakeProfitStopLossField, triggerPrice: string) {
  return calculateTpslProfitRateFromPrice({
    field,
    side: props.side,
    referencePrice: props.referencePrice,
    leverage: props.leverage,
    triggerPrice
  })
}

const takeProfitPriceInput = computed({
  get: () => model.value.takeProfitPrice,
  set: (value: string) => {
    model.value.takeProfitPrice = value
    model.value.takeProfitProfitRate = calculateProfitRate('takeProfit', value)
  }
})

const stopLossPriceInput = computed({
  get: () => model.value.stopLossPrice,
  set: (value: string) => {
    model.value.stopLossPrice = value
    model.value.stopLossProfitRate = calculateProfitRate('stopLoss', value)
  }
})

const takeProfitRateInput = computed({
  get: () => model.value.takeProfitProfitRate,
  set: (value: string) => {
    const nextRate = normalizeProfitRate(value)
    model.value.takeProfitProfitRate = nextRate
    skipTakeProfitRateSync.value = true
    model.value.takeProfitPrice = nextRate ? calculatePrice('takeProfit', nextRate) : ''
  }
})

const stopLossRateInput = computed({
  get: () => model.value.stopLossProfitRate,
  set: (value: string) => {
    const nextRate = normalizeProfitRate(value, STOP_LOSS_RATE_MAX)
    model.value.stopLossProfitRate = nextRate
    skipStopLossRateSync.value = true
    model.value.stopLossPrice = nextRate ? calculatePrice('stopLoss', nextRate) : ''
  }
})

const takeProfitScaleValue = computed({
  get: () => Number(model.value.takeProfitProfitRate || 0),
  set: (value: number) => {
    takeProfitRateInput.value = `${value}`
  }
})

const stopLossScaleValue = computed({
  get: () => Number(model.value.stopLossProfitRate || 0),
  set: (value: number) => {
    stopLossRateInput.value = `${value}`
  }
})

const showTakeProfitClear = computed(() =>
  Boolean(model.value.takeProfitPrice || model.value.takeProfitProfitRate)
)
const showStopLossClear = computed(() =>
  Boolean(model.value.stopLossPrice || model.value.stopLossProfitRate)
)

function getTriggerOperator(field: TakeProfitStopLossField) {
  const shouldTriggerOnRise = (field === 'takeProfit') === (props.side === 'long')
  return shouldTriggerOnRise ? '≥' : '≤'
}

function formatInputValue(value: string, precision: number) {
  const valueBn = $b(value)
  if (valueBn.isNaN())
    return '--'

  const formatted = valueBn.toFixed(precision)
  return precision > 0 ? formatted.replace(/\.?0+$/, '') : formatted
}

function getEstimatedProfit(field: TakeProfitStopLossField) {
  const triggerPrice = field === 'takeProfit'
    ? model.value.takeProfitPrice
    : model.value.stopLossPrice

  return calculateTpslEstimatedProfit({
    side: props.side,
    referencePrice: props.referencePrice,
    triggerPrice,
    quantity: props.available,
    leverage: props.leverage,
    allowZeroTriggerPrice: field === 'stopLoss'
  })
}

function getEstimatedProfitClass(field: TakeProfitStopLossField) {
  const profit = getEstimatedProfit(field)
  if (!profit)
    return 'color-text-950'

  return $b(profit.pnl).lt(0) ? 'color-state-error-500' : 'color-state-success-500'
}

function formatEstimatedProfit(field: TakeProfitStopLossField) {
  const profit = getEstimatedProfit(field)
  if (!profit)
    return '--'

  return `${$b(profit.pnl).toFormat(4)} ${props.quoteSymbol} (${$b(profit.profitRate).toFormat(2)}%)`
}

function shouldShowEstimatedProfit(field: TakeProfitStopLossField) {
  const triggerPrice = field === 'takeProfit'
    ? model.value.takeProfitPrice
    : model.value.stopLossPrice

  return Boolean(triggerPrice) && Boolean(getEstimatedProfit(field))
}

function clearTakeProfit() {
  model.value.takeProfitPrice = ''
  model.value.takeProfitProfitRate = ''
}

function clearStopLoss() {
  model.value.stopLossPrice = ''
  model.value.stopLossProfitRate = ''
}

watch(
  () => [model.value.takeProfitPrice, props.referencePrice, props.side, props.leverage] as const,
  ([triggerPrice]) => {
    if (skipTakeProfitRateSync.value) {
      skipTakeProfitRateSync.value = false
      return
    }

    model.value.takeProfitProfitRate = calculateProfitRate('takeProfit', triggerPrice)
  },
  { immediate: true }
)

watch(
  () => [model.value.stopLossPrice, props.referencePrice, props.side, props.leverage] as const,
  ([triggerPrice]) => {
    if (skipStopLossRateSync.value) {
      skipStopLossRateSync.value = false
      return
    }

    model.value.stopLossProfitRate = calculateProfitRate('stopLoss', triggerPrice)
  },
  { immediate: true }
)
</script>

<template>
  <div class="contract-position-full-tpsl">
    <div>
      <div class="flex items-center justify-between gap-8px">
        <span class="text-body-3b color-text-950">{{ $t('user.tradeApiTpslTakeProfit') }}</span>
        <button
          v-if="showTakeProfitClear"
          type="button"
          class="contract-position-full-tpsl__clear"
          :disabled="disabled"
          :aria-label="$t('user.tradeApiTpslClear')"
          @click="clearTakeProfit"
        >
          <SvgIcon icon="Delete1" size="16" :color="appStore.semanticColor.icon['500']" />
        </button>
      </div>
      <div class="mt-8px grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-8px">
        <FormattedNumberInput
          v-model="takeProfitPriceInput"
          :placeholder="$t('user.tradeDialogTakeProfitTriggerPrice')"
          :suffix="quoteSymbol"
          :step="priceStep"
          :precision="pricePrecision"
          :disabled="disabled"
        />
        <FormattedNumberInput
          v-model="takeProfitRateInput"
          :placeholder="$t('user.tradeApiTpslProfitRate')"
          suffix="%"
          step="1"
          :precision="0"
          :disabled="disabled"
        />
      </div>
      <PercentScale
        v-model="takeProfitScaleValue"
        class="contract-position-full-tpsl__scale mt-8px"
        :marks="PROFIT_RATE_MARKS"
        :disabled="disabled"
      />
      <p v-if="shouldShowEstimatedProfit('takeProfit')" class="contract-position-full-tpsl__condition text-caption-2 color-text-500">
        {{ $t('user.tradeApiTpslConditionBefore', {
          operator: getTriggerOperator('takeProfit'),
          price: formatInputValue(takeProfitPriceInput, pricePrecision),
          quoteSymbol,
        }) }}
        <span class="color-text-950">{{ $t('user.tradeApiTpslBestMarketPrice') }}</span>
        {{ $t('user.tradeApiTpslConditionAfter', {
          quantity: formatInputValue(available, quantityPrecision),
          symbol: displaySymbol,
        }) }}
        <span :class="getEstimatedProfitClass('takeProfit')">{{ formatEstimatedProfit('takeProfit') }}</span>
      </p>
    </div>

    <div class="mt-16px">
      <div class="flex items-center justify-between gap-8px">
        <span class="text-body-3b color-text-950">{{ $t('user.tradeApiTpslStopLoss') }}</span>
        <button
          v-if="showStopLossClear"
          type="button"
          class="contract-position-full-tpsl__clear"
          :disabled="disabled"
          :aria-label="$t('user.tradeApiTpslClear')"
          @click="clearStopLoss"
        >
          <SvgIcon icon="Delete1" size="16" :color="appStore.semanticColor.icon['500']" />
        </button>
      </div>
      <div class="mt-8px grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-8px">
        <FormattedNumberInput
          v-model="stopLossPriceInput"
          :placeholder="$t('user.tradeDialogStopLossTriggerPrice')"
          :suffix="quoteSymbol"
          :step="priceStep"
          :precision="pricePrecision"
          :disabled="disabled"
        />
        <FormattedNumberInput
          v-model="stopLossRateInput"
          :placeholder="$t('user.tradeApiTpslProfitRate')"
          suffix="%"
          step="1"
          :precision="0"
          :disabled="disabled"
        />
      </div>
      <PercentScale
        v-model="stopLossScaleValue"
        class="contract-position-full-tpsl__scale mt-8px"
        :marks="STOP_LOSS_RATE_MARKS"
        :disabled="disabled"
      />
      <p v-if="shouldShowEstimatedProfit('stopLoss')" class="contract-position-full-tpsl__condition text-caption-2 color-text-500">
        {{ $t('user.tradeApiTpslConditionBefore', {
          operator: getTriggerOperator('stopLoss'),
          price: formatInputValue(stopLossPriceInput, pricePrecision),
          quoteSymbol,
        }) }}
        <span class="color-text-950">{{ $t('user.tradeApiTpslBestMarketPrice') }}</span>
        {{ $t('user.tradeApiTpslConditionAfter', {
          quantity: formatInputValue(available, quantityPrecision),
          symbol: displaySymbol,
        }) }}
        <span :class="getEstimatedProfitClass('stopLoss')">{{ formatEstimatedProfit('stopLoss') }}</span>
      </p>
    </div>
  </div>
</template>

<style scoped lang="less">
.contract-position-full-tpsl__clear {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  padding: 0;
  border: 0;
  border-radius: 4px;
  background: transparent;
  cursor: pointer;

  &:hover {
    background: var(--v-bg-100);
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
}

.contract-position-full-tpsl__scale {
  padding: 0 8px;
}
</style>
