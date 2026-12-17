<script setup lang="ts">
import type { SelectProps } from 'tdesign-vue-next'
import type { SelectOption } from '../types'

defineProps<{
  label: string
  options: SelectOption[]
  placeholder?: string
  loading?: boolean
  disabled?: boolean
  filterable?: boolean
}>()

const emit = defineEmits<{
  search: Parameters<NonNullable<SelectProps['onSearch']>>
  focus: Parameters<NonNullable<SelectProps['onFocus']>>
  change: Parameters<NonNullable<SelectProps['onChange']>>
  blur: Parameters<NonNullable<SelectProps['onBlur']>>
}>()

const model = defineModel<string>({ default: '' })
</script>

<template>
  <div class="flex flex-col gap-8px">
    <span class="text-caption-2 color-text-500">{{ label }}</span>
    <t-select
      v-model="model"
      class="trade-dialog-labeled-select w-full"
      :options="options"
      :placeholder="placeholder"
      :loading="loading"
      :disabled="disabled"
      :filterable="filterable"
      @search="(...args) => emit('search', ...args)"
      @focus="(...args) => emit('focus', ...args)"
      @change="(...args) => emit('change', ...args)"
      @blur="(...args) => emit('blur', ...args)"
    />
  </div>
</template>

<style scoped lang="less">
.trade-dialog-labeled-select {
  :deep(.t-input) {
    height: 36px;
  }

  :deep(.t-input__wrap) {
    min-height: 36px;
  }
}
</style>
