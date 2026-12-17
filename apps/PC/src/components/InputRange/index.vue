<script setup lang="ts">
import { $b, $t } from '@/utils'

interface Props {
  min?: number
  max?: number
  minPlaceholder?: string
  maxPlaceholder?: string
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false
})

const emit = defineEmits(['start', 'end'])

function formatDisplayValue(val: number | undefined): string {
  return val === undefined ? '' : $b(val).toFormat()
}

function isPartialNumber(val: string): boolean {
  return /^-$|^-0$|^-0\.$|^-?\d*\.$/.test(val)
}

function isValidNumber(val: string): boolean {
  if (val === '-0') return false
  // eslint-disable-next-line regexp/no-unused-capturing-group
  return /^-?\d+(\.\d+)?$/.test(val)
}

function cleanInputValue(val: string): string {
  let cleanVal = val.replace(/[^\d.-]/g, '')

  if (cleanVal.includes('-')) {
    cleanVal = cleanVal.startsWith('-') ? `-${cleanVal.substring(1).replace(/-/g, '')}` : cleanVal.replace(/-/g, '')
  }

  if (cleanVal.includes('.')) {
    const parts = cleanVal.split('.')
    cleanVal = `${parts[0]}.${parts.slice(1).join('')}`
  }

  if (/^0+$/.test(cleanVal)) return '0'

  cleanVal = cleanVal.replace(/^0+(\d)/, (_, d) => d)

  return cleanVal
}

function handleValueUpdate(val: string, displayRef: Ref<string>, modelValue: Ref<number | undefined>) {
  const cleanVal = cleanInputValue(val)
  displayRef.value = cleanVal

  if (cleanVal === '') {
    modelValue.value = undefined
  } else if (isValidNumber(cleanVal)) {
    let numValue = Number(cleanVal)
    if (props.min !== undefined && numValue < props.min) {
      numValue = props.min
      displayRef.value = String(numValue)
    }
    if (props.max !== undefined && numValue > props.max) {
      numValue = props.max
      displayRef.value = String(numValue)
    }
    modelValue.value = numValue
  } else if (!isPartialNumber(cleanVal)) {
    modelValue.value = undefined
  }
}

function handleBlur(displayRef: Ref<string>, modelValue: Ref<number | undefined>, emitEvent: (val: number | undefined) => void) {
  const val = displayRef.value
  if (val === '' || isPartialNumber(val)) {
    modelValue.value = undefined
    displayRef.value = ''
  } else if (isValidNumber(val)) {
    let numValue = Number(val)
    if (props.min !== undefined && numValue < props.min) {
      numValue = props.min
      displayRef.value = String(numValue)
    }
    if (props.max !== undefined && numValue > props.max) {
      numValue = props.max
      displayRef.value = String(numValue)
    }
    modelValue.value = numValue
    emitEvent(modelValue.value)
  }
  emitEvent(modelValue.value)
}

const start = defineModel<number | undefined>('start')
const end = defineModel<number | undefined>('end')
const startDisplay = ref('')
const endDisplay = ref('')

function onStartInput(val: string | number) {
  handleValueUpdate(String(val), startDisplay, start)
}

function onEndInput(val: string | number) {
  handleValueUpdate(String(val), endDisplay, end)
}

function onStartBlur() {
  handleBlur(startDisplay, start, val => emit('start', val))
}

function onEndBlur() {
  handleBlur(endDisplay, end, val => emit('end', val))
}

watch(start, newVal => {
  startDisplay.value = formatDisplayValue(newVal)
})

watch(end, newVal => {
  endDisplay.value = formatDisplayValue(newVal)
})
</script>

<template>
  <div class="input-range">
    <t-input class="input" :model-value="startDisplay" :placeholder="props.minPlaceholder || $t('common.minValue')" :disabled="disabled" @blur="onStartBlur" @change="onStartInput">
      <template #prefix-icon>
        <slot name="start-prefix-icon" />
      </template>
      <template #suffix-icon>
        <slot name="start-suffix-icon" />
      </template>
    </t-input>
    <div>
      <slot name="split">
        -
      </slot>
    </div>
    <t-input class="input" :model-value="endDisplay" :placeholder="props.maxPlaceholder || $t('common.maxValue')" :disabled="disabled" @blur="onEndBlur" @change="onEndInput">
      <template #prefix-icon>
        <slot name="end-prefix-icon" />
      </template>
      <template #suffix-icon>
        <slot name="end-suffix-icon" />
      </template>
    </t-input>
  </div>
</template>

<style scoped lang="scss">
.input-range {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;

  .input {
    width: calc((100% - 20px) / 2);
  }
}
</style>
