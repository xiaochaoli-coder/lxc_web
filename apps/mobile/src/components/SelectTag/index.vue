<script setup lang="ts">
type ValueType = [string | number, string | number] | undefined

const props = withDefaults(
  defineProps<{
    options: { label: string, value: ValueType }[]
    disabled?: boolean
  }>(),
  {
    disabled: false
  }
)

const emit = defineEmits(['select'])

const modelValue = defineModel<ValueType>()

function isEqual(a: ValueType, b: ValueType): boolean {
  if (a === b) return true
  if (a == null || b == null) return a === b
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false
    return a.every((item, index) => item === b[index])
  }
  return false
}

function handleSelect(value: ValueType) {
  modelValue.value = value
  emit('select', value)
}

function setModelValue(value: ValueType) {
  modelValue.value = value
}

defineExpose({
  setModelValue
})
</script>

<template>
  <view class="select-tag">
    <view
      v-for="(item, index) in options"
      :key="index"
      class="tag text-caption-1b color-text-500"
      :class="{ active: isEqual(modelValue, item.value), disabled }"
      @click="handleSelect(item.value)"
    >
      {{ item.label }}
    </view>
  </view>
</template>

<style lang="scss" scoped>
.select-tag {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16rpx;

  .tag {
    flex-shrink: 0;
    padding: 12rpx;
    border: 2rpx solid var(--v-border-200);

    &.active {
      border-color: var(--v-border-brand-1);
      color: var(--v-text-brand-1);
    }

    &.disabled {
      color: var(--v-text-500);
      border-color: var(--v-border-200);
    }
  }
}
</style>
