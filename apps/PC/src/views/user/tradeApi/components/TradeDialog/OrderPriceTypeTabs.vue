<script setup lang="ts">
import type { OrderPriceType } from './types'

const model = defineModel<OrderPriceType>({ required: true })
const modelTabOptions = [
  { value: 'limit', label: $t('mock.limitOrder') },
  { value: 'market', label: $t('mock.marketOrder') }
] as const
</script>

<template>
  <!-- <t-tabs v-model="model" class="order-price-tabs">
    <t-tab-panel value="limit" :label="$t('mock.limitOrder')" />
    <t-tab-panel value="market" :label="$t('mock.marketOrder')" />
  </t-tabs> -->
  <div class="order-price-tabs flex items-center gap-16px">
    <t-link
      v-for="item in modelTabOptions"
      :key="item.value"
      hover="color"
      :underline="false"
      class="order-price-tabs_item"
      :class="model === item.value && 'is-active'"
      @click="model = item.value"
    >
      {{ item.label }}
    </t-link>
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';
.order-price-tabs {
  border-bottom: solid 1px var(--v-border-200);
  padding-bottom: 8px;
  .order-price-tabs_item {
    .text-caption-1();
    color: var(--v-text-500);
    &.is-active {
      .text-caption-1b();
      color: var(--v-text-950);
    }
  }
}
// .order-price-tabs {
//   :deep(.t-tabs__header) {
//     margin-bottom: 0;
//   }

//   :deep(.t-tabs__nav-item) {
//     .text-body-3b();
//     color: var(--v-text-500);
//   }

//   :deep(.t-tabs__nav-item.t-is-active) {
//     color: var(--v-text-950);
//   }
// }
</style>
