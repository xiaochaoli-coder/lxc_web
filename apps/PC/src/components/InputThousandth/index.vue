<script setup lang="ts">
import { ref, watch } from 'vue'

interface Props {
  modelValue?: string | number
  placeholder?: string
  disabled?: boolean
  clearable?: boolean
  max?: number
  min?: number
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  placeholder: '',
  disabled: false,
  clearable: true
})

const emit = defineEmits(['update:modelValue', 'change', 'blur'])

const displayValue = ref('')

// 格式化数字为千分位
function formatThousandth(value: string | number): string {
  if (!value && value !== 0) return ''
  
  const num = String(value).replace(/,/g, '')
  if (!/^\d+(?:\.\d*)?$/.test(num)) return String(value)
  
  const parts = num.split('.')
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return parts.join('.')
}

// 移除千分位符号
function removeThousandth(value: string): string {
  return value.replace(/,/g, '')
}

// 初始化显示值
watch(() => props.modelValue, newVal => {
  if (newVal !== undefined && newVal !== null && newVal !== '') {
    displayValue.value = formatThousandth(newVal)
  } else {
    displayValue.value = ''
  }
}, { immediate: true })

// 处理输入
function handleInput(value: string) {
  // 只允许数字和小数点
  let cleanValue = value.replace(/[^\d.]/g, '')
  
  // 确保只有一个小数点
  const parts = cleanValue.split('.')
  if (parts.length > 2) {
    cleanValue = `${parts[0]}.${parts.slice(1).join('')}`
  }
  
  // 更新显示值
  displayValue.value = cleanValue
  
  // 发出原始数字值
  const numValue = removeThousandth(cleanValue)
  emit('update:modelValue', numValue)
  emit('change', numValue)
}

// 处理失焦
function handleBlur() {
  // 失焦时格式化显示
  const numValue = removeThousandth(displayValue.value)
  if (numValue) {
    // 验证范围
    const num = Number(numValue)
    if (props.min !== undefined && num < props.min) {
      displayValue.value = formatThousandth(props.min)
      emit('update:modelValue', String(props.min))
    } else if (props.max !== undefined && num > props.max) {
      displayValue.value = formatThousandth(props.max)
      emit('update:modelValue', String(props.max))
    } else {
      displayValue.value = formatThousandth(numValue)
    }
  }
  emit('blur')
}

// 处理清空
function handleClear() {
  displayValue.value = ''
  emit('update:modelValue', '')
  emit('change', '')
}
</script>

<template>
  <t-input
    :value="displayValue"
    :placeholder="placeholder"
    :disabled="disabled"
    :clearable="clearable"
    @input="handleInput"
    @blur="handleBlur"
    @clear="handleClear"
  />
</template>

<style lang="less" scoped>
</style>
