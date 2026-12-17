<script setup lang="ts">
import type {
  FuturesOrderUnitFormState,
  FuturesOrderUnitInput,
  FuturesOrderUnitMode,
  FuturesOrderUnitRules
} from '../utils/futuresOrderUnit'
import InputDigitThousandth from '@/components/InputDigitThousandth'
import Tag from '@/components/Tag'
import { $b, $t } from '@/utils'
import {
  createFuturesOrderUnitInput,
  getFuturesOrderUnitTitle,
  normalizeFuturesInput,
  sanitizeFuturesValue,
  truncateFuturesValue
} from '../utils/futuresOrderUnit'
import PercentScale from './PercentScale.vue'

const props = defineProps<{
  modelValue: FuturesOrderUnitFormState
  orderUnitMode: FuturesOrderUnitMode
  rules: FuturesOrderUnitRules | null
  baseCoin: string
  quoteCoin: string
  sliderMaximum: string | null
  disabled: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [value: FuturesOrderUnitFormState]
  'unitClick': []
}>()

const activeInput = computed(() => props.modelValue[props.orderUnitMode])
const suffixText = computed(() => getFuturesOrderUnitTitle(
  props.orderUnitMode,
  props.baseCoin,
  props.quoteCoin
))
const placeholder = computed(() => {
  return props.orderUnitMode === 'quantity'
    ? $t('user.tradeDialogContractUnitQuantityLabel')
    : props.orderUnitMode === 'cost'
      ? $t('user.tradeDialogContractUnitCostLabel')
      : $t('user.tradeDialogContractUnitValueLabel')
})
const inputPrecision = computed(() => props.orderUnitMode === 'quantity'
  ? props.rules?.quantityPrecision
  : props.rules?.pricePrecision
)
const inputMinimum = computed(() => props.orderUnitMode === 'quantity'
  ? props.rules?.minTradeAmount
  : props.rules?.minTradeUsdt
)
const sliderDisabled = computed(() => props.disabled || !props.rules || !props.sliderMaximum)

function updateActiveInput(patch: Partial<FuturesOrderUnitInput>) {
  emit('update:modelValue', {
    ...props.modelValue,
    [props.orderUnitMode]: {
      ...activeInput.value,
      ...patch
    }
  })
}

function handleInput(event: { value: string }) {
  updateActiveInput({
    amount: sanitizeFuturesValue(event.value),
    percent: undefined,
    sliderValue: 0
  })
}

function handleBlur() {
  const precision = inputPrecision.value
  const minimum = inputMinimum.value
  if (precision === undefined || !minimum) return
  updateActiveInput({ amount: normalizeFuturesInput(activeInput.value.amount, precision, minimum) })
}

function handlePercentChange(percent: number) {
  const precision = inputPrecision.value
  if (sliderDisabled.value || precision === undefined || !props.sliderMaximum) return

  const amount = truncateFuturesValue($b(props.sliderMaximum).times(percent).dividedBy(100).toFixed(), precision)
  updateActiveInput({ amount, percent, sliderValue: percent })
}

function handleDisplayClick() {
  updateActiveInput({ ...createFuturesOrderUnitInput() })
}
</script>

<template>
  <view class="futures-order-unit-field">
    <InputDigitThousandth
      :model-value="activeInput.amount"
      class="futures-order-unit-field__input"
      :placeholder="placeholder"
      suffix-clickable
      :display-value="activeInput.percent === undefined ? '' : `${activeInput.percent}%`"
      :display-active="activeInput.percent !== undefined"
      :display-focus-delay="100"
      :disabled="disabled || !rules"
      @update:model-value="updateActiveInput({ amount: $event })"
      @input="handleInput"
      @blur="handleBlur"
      @display-click="handleDisplayClick"
      @suffix-click="emit('unitClick')"
    >
      <template #suffix>
        <Tag class="futures-order-unit-field__unit-tag">
          {{ suffixText }}
        </Tag>
      </template>
    </InputDigitThousandth>
    <PercentScale
      :model-value="activeInput.sliderValue"
      class="mt-16rpx"
      :disabled="sliderDisabled"
      @update:model-value="handlePercentChange"
    />
  </view>
</template>

<style scoped lang="less">
.futures-order-unit-field__unit-tag {
  cursor: pointer;
}
</style>
