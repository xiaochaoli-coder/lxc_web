<script setup lang="ts">
import { clampValue, formatThousandth, normalizeNumber, sanitizeInput } from './utils'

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

/** 显示值（用于输入框显示，带千分位格式化） */
const displayValue = ref('')

/** 标记是否正在输入中（避免外部修改 model 时覆盖用户输入） */
const isInputting = ref(false)

/**
 * 格式化显示值
 */
function formatDisplay(value: string): string {
  if (!value) return ''
  return props.thousandth ? formatThousandth(value) : value
}

/**
 * 初始化显示值
 * 当 model 值改变时同步到内部状态（仅在非输入状态时）
 */
watch(
  () => model.value,
  newVal => {
    // 用户正在输入时，不覆盖显示值
    if (isInputting.value) return

    const strValue = newVal != null ? String(newVal) : ''
    displayValue.value = formatDisplay(strValue)
  },
  { immediate: true }
)

/**
 * 监听 min/max 变化，自动应用范围限制
 */
watch([() => props.min, () => props.max], () => {
  if (!displayValue.value) return

  const rawValue = displayValue.value.replace(/,/g, '')
  const clamped = clampValue(rawValue, props.min, props.max)

  if (Number(clamped) !== Number(rawValue)) {
    model.value = clamped
    // 用户正在输入时需要手动更新显示值
    if (isInputting.value) {
      displayValue.value = formatDisplay(clamped)
    }
  }
})

/**
 * 处理输入事件
 * 实时清理非法字符并格式化显示
 */
function handleInput(data: { value: string }) {
  isInputting.value = true

  const rawValue = data.value.replace(/,/g, '')
  const sanitized = sanitizeInput(rawValue)
  nextTick(() => {
    displayValue.value = formatDisplay(sanitized)
  })
}

/**
 * 处理失焦事件
 * 完整校验：标准化 + 范围限制 + 同步到父组件
 */
function handleBlur(data: { value: string }) {
  let result = data.value.replace(/,/g, '')
  result = sanitizeInput(result)
  result = normalizeNumber(result)
  result = clampValue(result, props.min, props.max)

  displayValue.value = formatDisplay(result)

  // 同步到父组件（值变化时才更新）
  if (Number(result || 0) !== Number(model.value || 0)) {
    model.value = result
  }

  isInputting.value = false
}
</script>

<template>
  <wd-input v-model="displayValue" v-bind="$attrs" @input="handleInput" @blur="handleBlur">
    <template v-for="(_, key) in $slots" :key="key" #[key]="slotProps">
      <slot :name="key" v-bind="slotProps" />
    </template>
  </wd-input>
</template>

<style lang="less" scoped></style>
