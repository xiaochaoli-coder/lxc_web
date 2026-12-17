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
import {
  calculatePartialTpslPercentFromSize,
  calculatePartialTpslSizeFromPercent,
  clampPartialTpslSizeToAvailable
} from '../../components/TradeDialog/takeProfitStopLossQuantity'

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
  side: TakeProfitStopLossSide
  referencePrice: string
  leverage?: number
  quoteSymbol: string
  displaySymbol: string
  available: string
  availableDisplay: string
  priceStep?: string
  pricePrecision?: number
  quantityStep?: string
  quantityPrecision?: number
  disabled?: boolean
  priceDisabled?: boolean
  quantityDisabled?: boolean
}>(), {
  priceStep: '0.01',
  pricePrecision: 2,
  quantityStep: '0.0001',
  quantityPrecision: 4,
  leverage: 1,
  disabled: false,
  priceDisabled: false,
  quantityDisabled: false
})

const model = defineModel<PartialPositionTpSlFormState>({ required: true })

const appStore = useAppStore()

const PROFIT_RATE_MARKS = [0, 50, 100, 150, 200]
const STOP_LOSS_RATE_MARKS = [0, 25, 50, 75, 100]
const SIZE_PERCENT_MARKS = [0, 25, 50, 75, 100]
const PROFIT_RATE_MIN = 0
const PROFIT_RATE_MAX = 200
const STOP_LOSS_RATE_MAX = 100

const skipTakeProfitRateSync = ref(false)
const skipStopLossRateSync = ref(false)
const skipTakeProfitSizePercentSync = ref(false)
const skipStopLossSizePercentSync = ref(false)

const availableDisplay = computed(() => {
  if (props.availableDisplay)
    return props.availableDisplay

  if (!props.available || $b(props.available).isNaN())
    return `-- ${props.displaySymbol}`

  return `${$b(props.available).toFormat(props.quantityPrecision)} ${props.displaySymbol}`
})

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

function calculateSize(percent: string | number) {
  return calculatePartialTpslSizeFromPercent({
    available: props.available,
    percent,
    quantityPrecision: props.quantityPrecision
  })
}

function calculateSizePercent(size: string) {
  return calculatePartialTpslPercentFromSize({
    available: props.available,
    size
  })
}

function clampSizeToAvailable(size: string) {
  return clampPartialTpslSizeToAvailable({
    available: props.available,
    size,
    quantityPrecision: props.quantityPrecision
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

const takeProfitSizeInput = computed({
  get: () => model.value.takeProfitSize,
  set: (value: string) => {
    const nextSize = clampSizeToAvailable(value)
    model.value.takeProfitSize = nextSize
    model.value.takeProfitSizePercent = calculateSizePercent(nextSize)
  }
})

const stopLossSizeInput = computed({
  get: () => model.value.stopLossSize,
  set: (value: string) => {
    const nextSize = clampSizeToAvailable(value)
    model.value.stopLossSize = nextSize
    model.value.stopLossSizePercent = calculateSizePercent(nextSize)
  }
})

const takeProfitRateScaleValue = computed({
  get: () => Number(model.value.takeProfitProfitRate || 0),
  set: (value: number) => {
    takeProfitRateInput.value = `${value}`
  }
})

const stopLossRateScaleValue = computed({
  get: () => Number(model.value.stopLossProfitRate || 0),
  set: (value: number) => {
    stopLossRateInput.value = `${value}`
  }
})

const takeProfitSizeScaleValue = computed({
  get: () => Number(model.value.takeProfitSizePercent || 0),
  set: (value: number) => {
    model.value.takeProfitSizePercent = `${value}`
    skipTakeProfitSizePercentSync.value = true
    model.value.takeProfitSize = calculateSize(value)
  }
})

const stopLossSizeScaleValue = computed({
  get: () => Number(model.value.stopLossSizePercent || 0),
  set: (value: number) => {
    model.value.stopLossSizePercent = `${value}`
    skipStopLossSizePercentSync.value = true
    model.value.stopLossSize = calculateSize(value)
  }
})

const showTakeProfitClear = computed(() =>
  Boolean(model.value.takeProfitPrice || model.value.takeProfitProfitRate || model.value.takeProfitSize || model.value.takeProfitSizePercent)
)
const showStopLossClear = computed(() =>
  Boolean(model.value.stopLossPrice || model.value.stopLossProfitRate || model.value.stopLossSize || model.value.stopLossSizePercent)
)

function getTriggerOperator(field: TakeProfitStopLossField) {
  const isProfitDirection = field === 'takeProfit'
  const isLong = props.side === 'long'
  return isProfitDirection === isLong ? '≥' : '≤'
}

function formatInputValue(value: string, precision: number) {
  const valueBn = $b(value)
  if (valueBn.isNaN())
    return '--'

  return valueBn.toFixed(precision).replace(/\.?0+$/, '')
}

function getInputQuantityText(field: TakeProfitStopLossField) {
  return field === 'takeProfit'
    ? model.value.takeProfitSize
    : model.value.stopLossSize
}

function getEstimatedProfit(field: TakeProfitStopLossField) {
  const triggerPrice = field === 'takeProfit'
    ? model.value.takeProfitPrice
    : model.value.stopLossPrice
  const quantity = field === 'takeProfit'
    ? model.value.takeProfitSize
    : model.value.stopLossSize

  return calculateTpslEstimatedProfit({
    side: props.side,
    referencePrice: props.referencePrice,
    triggerPrice,
    quantity,
    leverage: props.leverage,
    allowZeroTriggerPrice: field === 'stopLoss'
  })
}

function shouldShowEstimatedProfit(field: TakeProfitStopLossField) {
  const triggerPrice = field === 'takeProfit'
    ? model.value.takeProfitPrice
    : model.value.stopLossPrice
  const quantity = field === 'takeProfit'
    ? model.value.takeProfitSize
    : model.value.stopLossSize

  return Boolean(triggerPrice && quantity && getEstimatedProfit(field))
}

function getEstimatedProfitClass(field: TakeProfitStopLossField) {
  const estimatedProfit = getEstimatedProfit(field)
  if (!estimatedProfit)
    return 'color-text-950'

  return $b(estimatedProfit.pnl).lt(0)
    ? 'color-state-error-500'
    : 'color-state-success-500'
}

function formatEstimatedProfit(field: TakeProfitStopLossField) {
  const estimatedProfit = getEstimatedProfit(field)
  if (!estimatedProfit)
    return ''

  return `${$b(estimatedProfit.pnl).toFormat(4)} ${props.quoteSymbol} (${$b(estimatedProfit.profitRate).toFormat(2)}%)`
}

function clearTakeProfit() {
  model.value.takeProfitPrice = ''
  model.value.takeProfitProfitRate = ''
  model.value.takeProfitSize = ''
  model.value.takeProfitSizePercent = ''
}

function clearStopLoss() {
  model.value.stopLossPrice = ''
  model.value.stopLossProfitRate = ''
  model.value.stopLossSize = ''
  model.value.stopLossSizePercent = ''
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

watch(
  () => [model.value.takeProfitSize, props.available] as const,
  ([size]) => {
    if (skipTakeProfitSizePercentSync.value) {
      skipTakeProfitSizePercentSync.value = false
      return
    }

    model.value.takeProfitSizePercent = calculateSizePercent(size)
  },
  { immediate: true }
)

watch(
  () => [model.value.stopLossSize, props.available] as const,
  ([size]) => {
    if (skipStopLossSizePercentSync.value) {
      skipStopLossSizePercentSync.value = false
      return
    }

    model.value.stopLossSizePercent = calculateSizePercent(size)
  },
  { immediate: true }
)
</script>

<template>
  <div class="contract-position-partial-tpsl">
    <div>
      <div class="flex items-center justify-between gap-8px">
        <span class="text-body-3b color-text-950">{{ $t('user.tradeApiTpslTakeProfit') }}</span>
        <button
          v-if="showTakeProfitClear"
          type="button"
          class="contract-position-partial-tpsl__clear"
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
          :disabled="disabled || priceDisabled"
        />
        <FormattedNumberInput
          v-model="takeProfitRateInput"
          :placeholder="$t('user.tradeApiTpslProfitRate')"
          suffix="%"
          step="1"
          :precision="0"
          :disabled="disabled || priceDisabled"
        />
      </div>
      <PercentScale
        v-model="takeProfitRateScaleValue"
        class="contract-position-partial-tpsl__scale mt-8px"
        :marks="PROFIT_RATE_MARKS"
        :disabled="disabled || priceDisabled"
      />

      <span class="mt-8px block text-body-3b color-text-950">{{ $t('user.tradeApiTpslQuantity') }}</span>
      <FormattedNumberInput
        v-model="takeProfitSizeInput"
        class="mt-8px"
        :placeholder="$t('user.tradeApiTpslQuantity')"
        :suffix="displaySymbol"
        :step="quantityStep"
        :precision="quantityPrecision"
        :disabled="disabled || quantityDisabled"
      />
      <PercentScale
        v-model="takeProfitSizeScaleValue"
        class="contract-position-partial-tpsl__scale mt-8px"
        :marks="SIZE_PERCENT_MARKS"
        :disabled="disabled || quantityDisabled"
      />
      <p class="mt-4px text-caption-1 color-text-500">
        {{ $t('user.tradeApiTpslPositionQuantity') }} {{ availableDisplay }}
      </p>
      <p
        v-if="shouldShowEstimatedProfit('takeProfit')"
        class="mt-8px text-caption-2 leading-20px color-text-500"
      >
        {{ $t('user.tradeApiTpslConditionBefore', {
          operator: getTriggerOperator('takeProfit'),
          price: formatInputValue(takeProfitPriceInput, pricePrecision),
          quoteSymbol,
        }) }}
        <span class="color-text-950">{{ $t('user.tradeApiTpslBestMarketPrice') }}</span>
        {{ $t('user.tradeApiTpslConditionAfter', {
          quantity: getInputQuantityText('takeProfit'),
          symbol: displaySymbol,
        }) }}
        <span :class="getEstimatedProfitClass('takeProfit')">
          {{ formatEstimatedProfit('takeProfit') }}
        </span>
      </p>
    </div>

    <div class="mt-20px">
      <div class="flex items-center justify-between gap-8px">
        <span class="text-body-3b color-text-950">{{ $t('user.tradeApiTpslStopLoss') }}</span>
        <button
          v-if="showStopLossClear"
          type="button"
          class="contract-position-partial-tpsl__clear"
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
          :disabled="disabled || priceDisabled"
        />
        <FormattedNumberInput
          v-model="stopLossRateInput"
          :placeholder="$t('user.tradeApiTpslProfitRate')"
          suffix="%"
          step="1"
          :precision="0"
          :disabled="disabled || priceDisabled"
        />
      </div>
      <PercentScale
        v-model="stopLossRateScaleValue"
        class="contract-position-partial-tpsl__scale mt-8px"
        :marks="STOP_LOSS_RATE_MARKS"
        :disabled="disabled || priceDisabled"
      />

      <span class="mt-8px block text-body-3b color-text-950">{{ $t('user.tradeApiTpslQuantity') }}</span>
      <FormattedNumberInput
        v-model="stopLossSizeInput"
        class="mt-8px"
        :placeholder="$t('user.tradeApiTpslQuantity')"
        :suffix="displaySymbol"
        :step="quantityStep"
        :precision="quantityPrecision"
        :disabled="disabled || quantityDisabled"
      />
      <PercentScale
        v-model="stopLossSizeScaleValue"
        class="contract-position-partial-tpsl__scale mt-8px"
        :marks="SIZE_PERCENT_MARKS"
        :disabled="disabled || quantityDisabled"
      />
      <p class="mt-4px text-caption-1 color-text-500">
        {{ $t('user.tradeApiTpslPositionQuantity') }} {{ availableDisplay }}
      </p>
      <p
        v-if="shouldShowEstimatedProfit('stopLoss')"
        class="mt-8px text-caption-2 leading-20px color-text-500"
      >
        {{ $t('user.tradeApiTpslConditionBefore', {
          operator: getTriggerOperator('stopLoss'),
          price: formatInputValue(stopLossPriceInput, pricePrecision),
          quoteSymbol,
        }) }}
        <span class="color-text-950">{{ $t('user.tradeApiTpslBestMarketPrice') }}</span>
        {{ $t('user.tradeApiTpslConditionAfter', {
          quantity: getInputQuantityText('stopLoss'),
          symbol: displaySymbol,
        }) }}
        <span :class="getEstimatedProfitClass('stopLoss')">
          {{ formatEstimatedProfit('stopLoss') }}
        </span>
      </p>
    </div>
  </div>
</template>

<style scoped lang="less">
.contract-position-partial-tpsl__clear {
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

.contract-position-partial-tpsl__scale {
  padding: 0 8px;
}
</style>
