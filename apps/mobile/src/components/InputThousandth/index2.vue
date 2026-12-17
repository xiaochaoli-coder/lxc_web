<script setup lang="ts">
import { useDebounceFn } from '@vueuse/core'

interface Props {
  min?: number
  max?: number
  thousandth?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  min: -Infinity,
  max: Infinity,
  thousandth: true
})

const model = defineModel<string | number>({ required: true })
const displayValue = ref('')

function thousandNumber(value: string | number): string {
  if (props.thousandth) return thousandNumberFn(value)

  return value.toString()
}

function thousandNumberFn(value: string | number): string {
  if (!value && value !== 0) return ''

  const numStr = value.toString().replace(/,/g, '')
  if (!/^-?\d*(?:\.\d*)?$/.test(numStr)) return ''

  const isNegative = numStr.startsWith('-')
  const absoluteNumStr = isNegative ? numStr.slice(1) : numStr
  const parts = absoluteNumStr.split('.')
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',')

  return isNegative ? `-${parts.join('.')}` : parts.join('.')
}

function sanitizeNumberInput(input: string): string {
  if (!input) return ''

  const isNegative = input.startsWith('-')
  if (isNegative) input = input.slice(1)
  input = input
    .replace(/^\.+/, '') // 去掉开头所有点
    .replace(/[^0-9.]/g, '') // 删除非数字和点
    .replace(/\.(?=.*\.)/g, '') // 保留第一个点
  input = input.replace(/^0+(\d)/, '$1') // 去掉前导零

  return input === '' ? (isNegative ? '-' : '') : isNegative ? `-${input}` : input
}

function fixNumber(value: string) {
  value = value.replace(/\.(\d*?[1-9])0+$|\.0+$/, '$1') // 去掉尾随零
  if (['-', '-0', '0.', '-0.'].includes(value)) value = '' // 处理不完整输入
  return value
}

function clampNumber(value: string | number, min: number, max: number): string {
  if (min === -Infinity && max === Infinity) return String(value)
  if (value == null) return ''
  if (min > max) throw new Error('min must be less than max')

  const num = Number(value)
  if (Number.isNaN(num)) return String(value)

  const result = Math.min(Math.max(num, min), max)
  return String(result)
}

watch([() => props.min, () => props.max], () => {
  model.value = clampNumber(model.value, props.min, props.max)
})

watch(
  () => model.value,
  newVal => {
    displayValue.value = newVal != null ? thousandNumber(newVal) : ''
  },
  { immediate: true }
)

function handleInput(data: { value: string, cursor: number, keyCode: number }) {
  const result = sanitizeNumberInput(data.value)

  displayValue.value = thousandNumber(result)
  model.value = fixNumber(result)
}

const debouncedFn = useDebounceFn(handleInput, 10)

function handleBlur(data: { value: string }) {
  let result = fixNumber(sanitizeNumberInput(data.value))
  result = clampNumber(result, props.min, props.max)

  displayValue.value = thousandNumber(result)
  if (Number(model.value) !== Number(result)) model.value = result
}
</script>

<template>
  <wd-input v-model="displayValue" v-bind="$attrs" @input="debouncedFn" @blur="handleBlur">
    <template v-for="(_, key) in $slots" :key="key" #[key]="slotProps">
      <slot :name="key" v-bind="slotProps" />
    </template>
  </wd-input>
</template>

<style lang="less" scoped></style>
