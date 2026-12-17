<script setup lang="ts">
import type { DropdownOption } from 'tdesign-vue-next'
import { NativeSvgIcon } from '@/components/SvgIcon'

interface Props {
  title?: string
  options?: Array<DropdownOption>
}

const props = defineProps<Props>()

const modelValue = defineModel<DropdownOption['key']>()

const showContent = computed(() => {
  if (!props.options) return props.title
  const index = props.options.findIndex(v => v.key === modelValue.value)
  if (!~index) return props.title
  return props.options[index].content || props.title
})

function handleClick(data: DropdownOption) {
  modelValue.value = data.key
}

const visible = ref(false)

function onVisibleChange(_visible: boolean) {
  visible.value = _visible
}
</script>

<template>
  <t-dropdown
    :options="props.options"
    :popup-props="{
      onVisibleChange,
    }"
    @click="handleClick"
  >
    <div
      class="head-select"
      :class="{
        select: modelValue,
        active: visible,
      }"
    >
      {{ showContent }}
      <NativeSvgIcon icon="TaillessLineArrowDown1" size="16" />
    </div>
  </t-dropdown>
</template>

<style scoped lang="less">
.head-select {
  display: flex;
  align-items: center;
  justify-content: end;
  gap: 8px;
  cursor: pointer;

  .native-svg-icon {
    color: var(--v-icon-400);
  }

  &.select {
    color: var(--v-text-brand-1);

    .native-svg-icon {
      color: var(--v-text-brand-1);
    }
  }

  &.active {
    .native-svg-icon {
      color: var(--v-text-brand-1);
    }
  }
}
</style>
