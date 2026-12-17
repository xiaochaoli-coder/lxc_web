<script setup lang="ts">
import type { TakeProfitStopLossSide } from './takeProfitStopLossCalculator'
import type { TakeProfitStopLossState } from './types'
import FormattedNumberInput from './FormattedNumberInput.vue'
import {
  calculateTpslPriceFromProfitRate,
  calculateTpslProfitRateFromPrice
} from './takeProfitStopLossCalculator'

const props = withDefaults(defineProps<{
  quoteSymbol: string
  priceStep?: string
  pricePrecision?: number
  disabled?: boolean
  referencePrice?: string
  side?: TakeProfitStopLossSide
  enablePercent?: boolean
}>(), {
  priceStep: '0.01',
  pricePrecision: 2,
  disabled: false,
  referencePrice: '',
  side: 'long',
  enablePercent: false
})

const model = defineModel<TakeProfitStopLossState>({ required: true })

const takeProfitPercent = ref('')
const stopLossPercent = ref('')

const skipTakeProfitPercentSync = ref(false)
const skipStopLossPercentSync = ref(false)

function formatPercentFromPrice(field: 'takeProfit' | 'stopLoss', triggerPrice: string) {
  return calculateTpslProfitRateFromPrice({
    field,
    side: props.side,
    referencePrice: props.referencePrice,
    triggerPrice
  })
}

function formatPriceFromPercent(field: 'takeProfit' | 'stopLoss', percent: string) {
  return calculateTpslPriceFromProfitRate({
    field,
    side: props.side,
    referencePrice: props.referencePrice,
    profitRate: percent,
    pricePrecision: props.pricePrecision
  })
}

const takeProfitPriceInput = computed({
  get: () => model.value.takeProfitTriggerPrice,
  set: (value: string) => {
    model.value.takeProfitTriggerPrice = value
    takeProfitPercent.value = formatPercentFromPrice('takeProfit', value)
  }
})

const stopLossPriceInput = computed({
  get: () => model.value.stopLossTriggerPrice,
  set: (value: string) => {
    model.value.stopLossTriggerPrice = value
    stopLossPercent.value = formatPercentFromPrice('stopLoss', value)
  }
})

const takeProfitPercentInput = computed({
  get: () => takeProfitPercent.value,
  set: (value: string) => {
    takeProfitPercent.value = value
    skipTakeProfitPercentSync.value = true
    model.value.takeProfitTriggerPrice = formatPriceFromPercent('takeProfit', value)
  }
})

const stopLossPercentInput = computed({
  get: () => stopLossPercent.value,
  set: (value: string) => {
    stopLossPercent.value = value
    skipStopLossPercentSync.value = true
    model.value.stopLossTriggerPrice = formatPriceFromPercent('stopLoss', value)
  }
})

watch(
  () => [model.value.takeProfitTriggerPrice, props.referencePrice, props.side] as const,
  ([triggerPrice]) => {
    if (skipTakeProfitPercentSync.value) {
      skipTakeProfitPercentSync.value = false
      return
    }

    takeProfitPercent.value = formatPercentFromPrice('takeProfit', triggerPrice)
  },
  { immediate: true }
)

watch(
  () => [model.value.stopLossTriggerPrice, props.referencePrice, props.side] as const,
  ([triggerPrice]) => {
    if (skipStopLossPercentSync.value) {
      skipStopLossPercentSync.value = false
      return
    }

    stopLossPercent.value = formatPercentFromPrice('stopLoss', triggerPrice)
  },
  { immediate: true }
)
</script>

<template>
  <div class="flex flex-col gap-16px">
    <div class="flex flex-col gap-8px">
      <span class="text-caption-2 color-text-500">{{ $t('user.tradeDialogTakeProfitTriggerPrice') }}</span>
      <div class="tpsl-field-grid" :class="{ 'tpsl-field-grid--with-percent': enablePercent }">
        <FormattedNumberInput
          v-model="takeProfitPriceInput"
          :suffix="quoteSymbol"
          :step="props.priceStep"
          :precision="props.pricePrecision"
          :disabled="props.disabled"
        />
        <FormattedNumberInput
          v-if="enablePercent"
          v-model="takeProfitPercentInput"
          suffix="%"
          step="1"
          :precision="0"
          :disabled="props.disabled"
        />
      </div>
    </div>
    <div class="flex flex-col gap-8px">
      <span class="text-caption-2 color-text-500">{{ $t('user.tradeDialogStopLossTriggerPrice') }}</span>
      <div class="tpsl-field-grid" :class="{ 'tpsl-field-grid--with-percent': enablePercent }">
        <FormattedNumberInput
          v-model="stopLossPriceInput"
          :suffix="quoteSymbol"
          :step="props.priceStep"
          :precision="props.pricePrecision"
          :disabled="props.disabled"
        />
        <FormattedNumberInput
          v-if="enablePercent"
          v-model="stopLossPercentInput"
          suffix="%"
          step="1"
          :precision="0"
          :disabled="props.disabled"
        />
      </div>
    </div>
  </div>
</template>

<style scoped lang="less">
.tpsl-field-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 8px;
}

.tpsl-field-grid--with-percent {
  grid-template-columns: minmax(0, 1fr) 104px;
}
</style>
