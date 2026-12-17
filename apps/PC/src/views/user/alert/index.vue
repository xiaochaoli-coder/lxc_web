<script setup lang="ts">
import { $t } from '@/utils'
import addressLargeTransfer from './addressLargeTransfer.vue'
import fundTracking from './fundTracking.vue'
import PriceTracking from './priceTracking.vue'
import tokenLargeTransfer from './tokenLargeTransfer.vue'
import volumeTracking from './volumeTracking.vue'

const categories = computed(() => [
  {
    label: $t('monitor.fundTrackingCategory'),
    value: 'fundTracking',
    children: [
      { label: $t('message.capitalTracking'), value: 'fundTracking', component: markRaw(fundTracking) },
      { label: $t('message.volumeTracking'), value: 'volumeTracking', component: markRaw(volumeTracking) }
    ]
  },
  {
    label: $t('monitor.onChainTrackingCategory'),
    value: 'onChainTracking',
    children: [
      { label: $t('monitor.largeTokenTransfer'), value: 'tokenTracking', component: markRaw(tokenLargeTransfer) },
      { label: $t('monitor.largeAddressTransfer'), value: 'addressTracking', component: markRaw(addressLargeTransfer) }
    ]
  },
  {
    label: $t('monitor.priceTrackingCategory'),
    value: 'priceTracking',
    children: [{ label: $t('message.priceTracking'), value: 'priceTracking', component: markRaw(PriceTracking) }]
  }
])

const activeCategory = ref('fundTracking')
const activeTab = ref('fundTracking')

const currentTabs = computed(() => {
  return categories.value.find(cat => cat.value === activeCategory.value)?.children || []
})

const showSecondaryTabs = computed(() => {
  return currentTabs.value.length > 1
})

const curComponent = computed(() => {
  return currentTabs.value.find(tab => tab.value === activeTab.value)?.component
})

function handleCategoryChange(categoryValue: string | number) {
  activeCategory.value = categoryValue as string
  const firstTab = categories.value.find(cat => cat.value === categoryValue)?.children[0]
  if (firstTab) {
    activeTab.value = firstTab.value
  }
}

const route = useRoute()

onMounted(() => {
  const category = route.query.category as string
  if (category) {
    activeCategory.value = category
  }
})
</script>

<template>
  <v-card class="alert-page">
    <t-tabs v-model="activeCategory" @change="handleCategoryChange">
      <t-tab-panel v-for="category in categories" :key="category.value" :value="category.value" :label="category.label" />
    </t-tabs>

    <div v-if="showSecondaryTabs" class="alert-page__tabs">
      <t-tag
        v-for="tab in currentTabs"
        :key="tab.value"
        :theme="activeTab === tab.value ? 'primary' : 'default'"
        :variant="activeTab === tab.value ? 'dark' : 'outline'"
        size="large"
        class="alert-page__tab"
        @click="activeTab = tab.value"
      >
        {{ tab.label }}
      </t-tag>
    </div>

    <component :is="curComponent" class="alert-page__content" />
  </v-card>
</template>

<style lang="less" scoped>
.alert-page {
  display: flex;
  flex-direction: column;

  .alert-page__tabs {
    margin-top: 16px;
    display: flex;
    gap: 16px;
    flex-wrap: wrap;
  }

  .alert-page__tab {
    cursor: pointer;
    transition: all 0.2s;

    &:hover {
      border-color: var(--td-brand-color);
    }
  }

  .alert-page__content {
    margin-top: 16px;
    min-height: 670px;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
}
</style>
