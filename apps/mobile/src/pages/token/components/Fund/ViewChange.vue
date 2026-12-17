<script setup lang="ts">
import type { Icon } from '@valulu/svg-library'
import { useAppStore } from '@/stores/app'

const appStore = useAppStore()

type Type = 'chart' | 'table'

const modelValue = defineModel<Type>({ default: 'chart' })

const options = [
  {
    icon: 'ChartColumn' as Icon,
    value: 'chart' as Type
  },
  {
    icon: 'Dashboard4' as Icon,
    value: 'table' as Type
  }
]
</script>

<template>
  <view class="options">
    <view v-for="item in options" :key="item.value" class="option" @click="modelValue = item.value">
      <v-svg-icon
        :icon="item.icon"
        :fixed-color="modelValue === item.value"
        :color="modelValue === item.value ? appStore.semanticColor.icon['950'] : appStore.semanticColor.icon['300']"
        size="40rpx"
      />
    </view>
  </view>
</template>

<style scoped lang="scss">
.options {
  display: inline-flex;
  align-items: center;
  border: 2rpx solid var(--v-border-200);
  font-size: 0;
  .option {
    padding: 12rpx;
    &:nth-child(1) {
      border-right: 2rpx solid var(--v-border-200);
    }
  }
}
</style>
