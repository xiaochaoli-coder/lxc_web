<script setup lang="ts">
import type { ToggleButtonIconOption, ToggleButtonLabelOption, ToggleButtonOption } from './types'
import type { Icon } from '@/components/SvgIcon'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'

defineOptions({ name: 'ToggleButton' })

const props = withDefaults(defineProps<Props>(), {
  options: () => []
})

interface Props {
  options?: Array<ToggleButtonOption>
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
</script>

<template>
  <view class="toggle-button">
    <wd-button
      v-for="item in options"
      :key="item.value"
      :class="item.icon && 'toggle-button_icon'"
      size="small"
      type="info"
      variant="plain"
      @click="handleClick(item)"
    >
      <SvgIcon
        v-if="item.icon"
        :icon="item.icon"
        :color="item.value === modelValue ? appStore.semanticColor.icon['950'] : appStore.semanticColor.icon['300']"
        :fixed-color="item.value === modelValue ? item.fixedColor : false"
      />
      <text v-else>
        {{ item.label }}
      </text>
    </wd-button>
  </view>
</template>

<style scoped lang="less">
.toggle-button {
  :deep(.wd-button) {
    --wot-button-small-padding: 0 24rpx;
    --wot-button-info-plain-bg: transparent;
  }

  &_icon {
    :deep(.wd-button__text) {
      line-height: 0;
    }
  }
}
</style>
