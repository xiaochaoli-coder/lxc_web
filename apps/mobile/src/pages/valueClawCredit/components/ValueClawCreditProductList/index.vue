<script setup lang="ts">
import type { ValueClawCreditProductListProps } from './types'
import ValueClawCreditCard from '../ValueClawCreditCard/index.vue'

const props = withDefaults(defineProps<ValueClawCreditProductListProps>(), {
  loading: false
})

const selectedId = defineModel<number | string>()

const popularId = computed(() => {
  return null
  // if (!props.products.length) return null
  // return props.products.reduce((max, product) => (
  //   product.creditCount > max.creditCount ? product : max
  // )).id
})

watch(
  () => props.products,
  products => {
    if (!products.length) {
      selectedId.value = undefined
      return
    }
    if (selectedId.value == null || !products.some(product => product.id === selectedId.value)) {
      selectedId.value = products[products.length - 1]?.id
    }
  },
  { immediate: true }
)

function handleSelect(id: number) {
  selectedId.value = id
}
</script>

<template>
  <view class="value-claw-credit-product-list">
    <view v-if="loading" class="value-claw-credit-product-list__loading">
      <wd-loading />
    </view>
    <view v-else-if="products.length" class="value-claw-credit-product-list__cards">
      <ValueClawCreditCard
        v-for="item in products"
        :key="item.id"
        :product="item"
        :active="selectedId === item.id"
        :popular="popularId === item.id"
        @click="handleSelect(item.id)"
      />
    </view>
    <view v-else class="value-claw-credit-product-list__empty">
      <v-empty />
    </view>
  </view>
</template>

<style scoped lang="less">
.value-claw-credit-product-list {
  &__cards {
    display: flex;
    flex-direction: column;
    gap: 32rpx;
    padding: 0 32rpx 32rpx;
  }

  &__loading,
  &__empty {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 64rpx 32rpx;
  }
}
</style>
