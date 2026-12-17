<script setup lang="ts">
const props = withDefaults(defineProps<Props>(), {
  options: () => [],
  animated: false,
  space: true
})

interface Props {
  options?: Array<{
    label: string
    value: string | number
  }>
  animated?: boolean
  space?: boolean
}

type Option = typeof props['options'][number]

const modelValue = defineModel<Option['value']>()

function handleTab(data: Option) {
  modelValue.value = data.value
}
</script>

<template>
  <div class="tabs" :class="{ 'gap-6px': props.space, 'no-space': !props.space && props.options.length > 2 }">
    <t-button
      v-for="item in props.options"
      :key="item.value"
      :variant="modelValue === item.value ? 'base' : 'outline'"
      v-bind="$attrs"
      @click="handleTab(item)"
    >
      {{ item.label }}
    </t-button>
  </div>
</template>

<style scoped lang="less">
.tabs {
  display: flex;
  align-items: center;
  &.no-space {
    .t-button {
      &:nth-child(2) {
        border-left: none;
        border-right: none;
      }
      &:hover {
        border-color: var(--v-border-200);
      }
    }
  }
}
</style>
