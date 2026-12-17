<script setup lang="ts">
import type { TdButtonProps } from 'tdesign-vue-next'
import type { ToggleButtonIconOption, ToggleButtonLabelOption, ToggleButtonOption } from './types'
import type { Icon } from '@/components/SvgIcon'
import { NativeSvgIcon } from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'

defineOptions({ name: 'ToggleButton' })

const props = withDefaults(defineProps<Props>(), {
  options: () => []
})

interface Props {
  options?: Array<ToggleButtonOption>
  size?: TdButtonProps['size']
}

type Option = typeof props['options'][number]

const modelValue = defineModel<Option['value']>()

function handleClick(data: Option) {
  modelValue.value = data.value
}

const appStore = useAppStore()

type ComputedOption = ToggleButtonLabelOption & ToggleButtonIconOption & {
  label?: string
  icon?: Icon
}

const options = computed<Array<ComputedOption>>(() => props.options.map(v => {
  if ('icon' in v) {
    return {
      ...v,
      color: v.color || appStore.semanticColor.icon['950'],
      label: void 0
    } as unknown as ComputedOption
  } else {
    return {
      ...v,
      icon: void 0,
      color: false,
      fixedColor: false
    } as unknown as ComputedOption
  }
}))

function getStyle(option: ComputedOption) {
  if (!option.icon) return void 0
  if (!option.color) return void 0
  if (option.value === modelValue.value) return void 0
  return {
    color: option.color
  }
}
</script>

<template>
  <div class="toggle-button">
    <t-button
      v-for="item in options"
      :key="item.value"
      :class="item.icon && 'toggle-button_icon'"
      :variant="item.value === modelValue ? 'base' : 'outline'"
      :style="getStyle(item)"
      :size="props.size"
      @click="handleClick(item)"
    >
      <NativeSvgIcon
        v-if="item.icon"
        :icon="item.icon"
        :fixed-color="item.value !== modelValue"
        size="16"
      />
      <span v-else>
        {{ item.label }}
      </span>
    </t-button>
  </div>
</template>

<style scoped lang="less">
.toggle-button {
  display: flex;

  :deep(.t-button) {
    &.toggle-button_icon {
      padding: 0 12px;
    }

    &.t-button--variant-outline.toggle-button_icon:hover {
      color: var(--v-text-brand-1) !important;
    }
  }
}
</style>
