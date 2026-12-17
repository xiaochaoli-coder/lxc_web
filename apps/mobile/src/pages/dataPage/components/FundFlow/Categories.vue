<script setup lang="ts">
import type { DefineComponent } from 'vue'
import { CapitalFlow } from '@valulu/enums'
import TagTabs from '@/components/TagTabs'
import { FadeTransition } from '@/components/Transition'
import CategoriesSource from './components/CategoriesTable.vue'

const CategoriesTable = CategoriesSource as DefineComponent<{
  type: CapitalFlow
}>

const spotFuturesOptions = computed(() => [
  { label: $t('route.Spot'), value: CapitalFlow.SPOT_AGGREGATION },
  { label: $t('route.Futures'), value: CapitalFlow.FUTURES_AGGREGATION }
])

const currentTab = ref<CapitalFlow>(CapitalFlow.SPOT_AGGREGATION)
const renderSet = reactive(new Set())

watchEffect(() => {
  renderSet.add(currentTab.value)
})
</script>

<template>
  <view class="categories">
    <TagTabs v-model="currentTab" :options="spotFuturesOptions" />
    <FadeTransition>
      <CategoriesTable
        v-if="renderSet.has(CapitalFlow.SPOT_AGGREGATION) && currentTab === CapitalFlow.SPOT_AGGREGATION"
        :type="CapitalFlow.SPOT_AGGREGATION"
      />
      <CategoriesTable
        v-else-if="renderSet.has(CapitalFlow.FUTURES_AGGREGATION) && currentTab === CapitalFlow.FUTURES_AGGREGATION"
        :type="CapitalFlow.FUTURES_AGGREGATION"
      />
    </FadeTransition>
  </view>
</template>

<style scoped lang="less">
.categories {
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}
</style>
