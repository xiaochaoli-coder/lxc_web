<script setup lang="ts">
import type { PointHomeNavIntent } from '@/stores/pointStayRoute'
import Tabs from '@/components/Tabs'
import { FadeTransition } from '@/components/Transition'
import { useTrackingChildrenPage } from '@/hooks/useChildrenPage'
import { usePointStayRouteStore } from '@/stores/pointStayRoute'
import GMEsFilter from './GMEsFilter.vue'
import Long from './Long.vue'
import LongInflowAlert from './LongInflowAlert.vue'
import Short from './Short.vue'

const props = defineProps<{
  pointNavIntent?: PointHomeNavIntent | null
}>()

const pointStayRouteStore = usePointStayRouteStore()

const { currentPage, options, componentPage, lazyComponent } = useTrackingChildrenPage([
  { name: 'LongInflowAlert', value: 'LongInflowAlert', component: LongInflowAlert },
  { name: 'Long', value: 'Long', component: Long },
  { name: 'Short', value: 'Short', component: Short },
  { name: 'GEMsFilters', value: 'GEMsFilters', component: GMEsFilter }
], {
  perPage: '/AIGEMs/AILongShort'
})

watch(
  () => props.pointNavIntent?.aiLongShortTab,
  tab => {
    if (tab && options.value.some(item => item.value === tab)) {
      currentPage.value = tab
    }
  },
  { immediate: true }
)

function syncStayRoute(page: string | number) {
  if (page === 'GEMsFilters') {
    pointStayRouteStore.registerRoute('gemsFilters')
    return
  }
  pointStayRouteStore.registerRoute(null)
}

watch(currentPage, page => {
  syncStayRoute(page)
}, { immediate: true })

onShow(() => {
  syncStayRoute(currentPage.value)
})

onHide(() => {
  pointStayRouteStore.registerRoute(null)
})

onUnmounted(() => {
  pointStayRouteStore.clearRouteIfMatches('gemsFilters')
})
</script>

<template>
  <view class="AI-long-short">
    <Tabs v-model="currentPage" :options="options" size="small" :font-size-transition="false" />
    <view class="flex-1 overflow-hidden">
      <FadeTransition>
        <component :is="componentPage" v-if="lazyComponent.has(currentPage)" />
      </FadeTransition>
    </view>
  </view>
</template>

<style scoped lang="less">
.AI-long-short {
  height: 100%;
  padding: 8rpx 32rpx 0;
  display: flex;
  flex-direction: column;
}
</style>
