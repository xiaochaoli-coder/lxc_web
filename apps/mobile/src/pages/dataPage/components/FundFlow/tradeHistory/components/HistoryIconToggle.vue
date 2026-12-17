<script setup lang="ts" generic="T extends string | number">
import type { Icon } from '@valulu/svg-library'
import { useAppStore } from '@/stores/app'

interface Option {
  icon: Icon
  value: T
}

defineProps<{
  options: Array<Option>
}>()

const modelValue = defineModel<T>()

const appStore = useAppStore()
</script>

<template>
  <view class="history-icon-toggle flex items-center gap-8rpx">
    <view
      v-for="item in options"
      :key="String(item.value)"
      class="history-icon-toggle__item flex items-center justify-center"
      :class="modelValue === item.value && 'history-icon-toggle__item--active'"
      @click="modelValue = item.value"
    >
      <v-svg-icon
        :icon="item.icon"
        size="40rpx"
        :fixed-color="modelValue === item.value"
        :color="modelValue === item.value ? appStore.semanticColor.icon['950'] : appStore.semanticColor.icon['300']"
      />
    </view>
  </view>
</template>

<style scoped lang="less">
.history-icon-toggle__item {
  width: 48rpx;
  height: 48rpx;
  border-radius: 4rpx;

  &--active {
    background-color: var(--v-bg-brand-1-light);
  }
}
</style>
