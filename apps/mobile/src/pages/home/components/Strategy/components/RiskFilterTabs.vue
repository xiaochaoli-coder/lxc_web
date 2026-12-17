<script setup lang="ts">
defineOptions({ name: 'StrategyRiskFilterTabs' })

const props = defineProps<{
  options: Option[]
}>()

interface Option {
  label: string
  value: string | number
}

const modelValue = defineModel<Option['value']>()

function selectOption(option: Option) {
  modelValue.value = option.value
}
</script>

<template>
  <view class="risk-filter-tabs">
    <view
      v-for="option in props.options"
      :key="option.value"
      class="risk-filter-tabs__item text-caption-1"
      :class="option.value === modelValue ? 'risk-filter-tabs__item--active' : 'risk-filter-tabs__item--default'"
      @click="selectOption(option)"
    >
      {{ option.label }}
    </view>
  </view>
</template>

<style scoped lang="less">
.risk-filter-tabs {
  display: flex;
  gap: 32rpx;
}

.risk-filter-tabs__item {
  padding: 12rpx 24rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  white-space: nowrap;
  transition:
    color 0.2s ease,
    background-color 0.2s ease;
}

.risk-filter-tabs__item--default {
  background-color: var(--v-bg-100);
  color: var(--v-text-950);
}

.risk-filter-tabs__item--active {
  background-color: var(--v-bg-brand-1);
  color: var(--v-text-000);
}
</style>
