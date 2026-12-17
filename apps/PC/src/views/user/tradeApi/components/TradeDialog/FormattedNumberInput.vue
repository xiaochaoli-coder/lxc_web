<script setup lang="ts">
import { NativeSvgIcon } from '@/components/SvgIcon'
import { formatThousandth } from '@/utils'

interface Props {
  placeholder?: string
  suffix?: string
  step?: string
  precision?: number
  disabled?: boolean
  theme?: 'normal' | 'column'
}

const props = withDefaults(defineProps<Props>(), {
  placeholder: '',
  suffix: '',
  step: '1',
  disabled: false,
  theme: 'normal'
})

const emit = defineEmits<{ blur: [] }>()

const model = defineModel<string>({ required: true })

const inputNumberRef = useTemplateRef('inputNumber')

const numericStep = computed(() => {
  const stepBn = $b(props.step)
  return stepBn.isNaN() ? 1 : stepBn.toNumber()
})

const decimalPlaces = computed(() => {
  if (props.precision !== void 0) return props.precision
  if (!props.step.includes('.')) return 0

  return props.step.split('.')[1]?.length ?? 0
})

function parseModelToBigNumber(raw: string) {
  const bn = $b(raw.replace(/,/g, ''))
  return bn.isNaN() ? null : bn
}

function formatNumericValue(value: number) {
  return decimalPlaces.value
    ? $b(value).decimalPlaces(decimalPlaces.value, 1).toFixed(decimalPlaces.value).replace(/\.?0+$/, '')
    : $b(value).decimalPlaces(0, 1).toFixed(0)
}

function resolveInputNumberFromModel(raw: string) {
  if (!raw)
    return void 0

  const bn = parseModelToBigNumber(raw)
  return bn ? bn.toNumber() : void 0
}

const inputValue = ref<number | undefined>(resolveInputNumberFromModel(model.value))

watch(
  () => [model.value, props.precision, props.step] as const,
  ([raw]) => {
    const nextValue = resolveInputNumberFromModel(raw)
    if (inputValue.value === nextValue)
      return

    inputValue.value = nextValue
  }
)

watch(inputValue, value => {
  if (value === void 0 || value === null || Number.isNaN(value)) {
    if (!model.value)
      return

    model.value = ''
    return
  }

  const formatted = formatNumericValue(value)
  if (formatted === model.value)
    return

  model.value = formatted
})

function handleBlur() {
  const parsedModel = parseModelToBigNumber(model.value)
  if (parsedModel)
    model.value = formatNumericValue(parsedModel.toNumber())

  inputValue.value = resolveInputNumberFromModel(model.value)
  emit('blur')
}

function adjustValue(direction: 'increase' | 'decrease') {
  const currentValue = inputValue.value ?? 0
  const nextValue = direction === 'increase'
    ? $b(currentValue).plus(props.step)
    : $b(currentValue).minus(props.step)

  inputValue.value = nextValue.decimalPlaces(decimalPlaces.value, 1).toNumber()
  inputNumberRef.value?.focus?.()
}

function focus() {
  inputNumberRef.value?.focus?.()
}

defineExpose({ focus })
</script>

<template>
  <div class="formatted-number-input" :class="{ 'formatted-number-input--column': theme === 'column', 'formatted-number-input--disabled': disabled }">
    <t-input-number
      ref="inputNumber"
      v-model="inputValue"
      class="formatted-number-input__input"
      theme="normal"
      :placeholder="placeholder"
      :step="numericStep"
      :decimal-places="decimalPlaces"
      :disabled="disabled"
      :format="formatThousandth"
      @blur="handleBlur"
    >
      <template #suffix>
        <slot name="suffix">
          <span v-if="suffix">{{ suffix }}</span>
        </slot>
      </template>
    </t-input-number>

    <div v-if="theme === 'column'" class="formatted-number-input__controls">
      <button
        type="button"
        class="formatted-number-input__control"
        :disabled="disabled"
        @mousedown.prevent
        @click.stop="adjustValue('increase')"
      >
        <NativeSvgIcon icon="TaillessLineArrowUp1" size="12" :fixed-color="false" />
      </button>
      <button
        type="button"
        class="formatted-number-input__control"
        :disabled="disabled"
        @mousedown.prevent
        @click.stop="adjustValue('decrease')"
      >
        <span class="formatted-number-input__control-icon--decrease">
          <NativeSvgIcon icon="TaillessLineArrowUp1" size="12" :fixed-color="false" />
        </span>
      </button>
    </div>
  </div>
</template>

<style scoped lang="less">
.formatted-number-input {
  display: block;
  position: relative;
  width: 100%;

  &__input {
    width: 100%;
  }

  :deep(.t-input) {
    width: 100%;
  }

  :deep(.t-input__wrap) {
    min-width: 0;
    width: 100%;
  }

  &--column {
    :deep(.t-input) {
      padding-right: calc(var(--td-comp-size-m) + var(--td-comp-paddingLR-s));
    }
  }

  &__controls {
    position: absolute;
    inset: 0 0 0 auto;
    display: grid;
    width: var(--td-comp-size-m);
    grid-template-rows: repeat(2, minmax(0, 1fr));
    z-index: 2;
    background: transparent;
  }

  &__control {
    appearance: none;
    box-sizing: border-box;
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 0;
    padding: 0;
    border: 1px solid var(--td-border-level-2-color);
    border-radius: 0;
    background: transparent;
    color: var(--td-text-color-secondary);
    cursor: pointer;
    transition: all cubic-bezier(0.38, 0, 0.24, 1) 0.2s;

    + .formatted-number-input__control {
      margin-top: -1px;
    }

    &:active {
      background: var(--td-bg-color-container-hover);
    }

    &:focus-visible {
      position: relative;
      z-index: 1;
      border-color: var(--td-brand-color);
    }

    &:disabled {
      cursor: not-allowed;
    }
  }

  &__control-icon--decrease {
    display: flex;
    transform: rotate(180deg);
  }

  &--column:not(&--disabled):hover {
    :deep(.t-input) {
      border-color: var(--td-brand-color);
    }

    .formatted-number-input__control {
      position: relative;
      z-index: 1;
      border-color: var(--td-brand-color);
      color: var(--td-brand-color);
    }
  }
}
</style>
