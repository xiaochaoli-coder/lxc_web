<script setup lang="ts">
import type { DropdownOption, TdPopupProps } from 'tdesign-vue-next'
import { NativeSvgIcon } from '@/components/SvgIcon'

interface Props {
  options: Array<{
    label: string
    value: string
  }>
  defaultTitle?: string
}

const props = withDefaults(defineProps<Props>(), {
  defaultTitle: 'Categories'
})

const options = computed<Array<DropdownOption>>(() => props.options.map(v => ({
  ...v,
  content: v.label
})))

const visible = ref(false)

const modelValue = defineModel()

function handleSelectTag(dropdownItem: DropdownOption) {
  modelValue.value = dropdownItem.value as string
}

const title = computed(() => {
  const index = options.value.findIndex(v => v.value === modelValue.value)
  if (~index) return options.value[index].content
  return ''
})

const popupProps: TdPopupProps = {
  onVisibleChange: v => {
    visible.value = v
  }
}
</script>

<template>
  <t-dropdown :options="options" :popup-props="popupProps" @click="handleSelectTag">
    <div class="w-fit flex flex-items-center gap-4px">
      {{ title || defaultTitle }}
      <NativeSvgIcon
        class="icon"
        :class="visible && 'icon-expand'"
        size="24"
        icon="TaillessLineArrowRight1"
      />
    </div>
  </t-dropdown>
</template>

<style scoped lang="less">
.icon {
  transition: all 0.3s;

  &.icon-expand {
    transform: rotate(90deg);
  }
}
</style>
