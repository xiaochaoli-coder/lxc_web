<script setup lang="ts">
import Tabs from '@/components/Tabs'
import { FadeTransition } from '@/components/Transition'
import { usePointStayRouteStore } from '@/stores/pointStayRoute'
import Categories from './Categories.vue'
import FMCapRatio from './FMCapRatio.vue'
import FundFlowHistory from './FundFlowHistory.vue'
import VolumeHistory from './VolumeHistory.vue'
import WhaleFlow from './WhaleFlow.vue'

const props = defineProps<{
  initialTab?: string | number
}>()

const tabs: Array<{
  label: string
  value: string | number
  component: any
}> = [
  { label: $t('route.WhaleFlow'), value: 'WhaleFlow', component: WhaleFlow },
  { label: $t('route.FundFlowHistory'), value: 'FundFlowHistory', component: FundFlowHistory },
  { label: $t('route.VolumeHistory'), value: 'VolumeHistory', component: VolumeHistory },
  { label: $t('route.Categories'), value: 'Categories', component: Categories },
  { label: $t('route.FMCapRatio'), value: 'FMCapRatio', component: FMCapRatio }
]

const currentTab = ref<string | number>('WhaleFlow')
const pointStayRouteStore = usePointStayRouteStore()

function syncStayRoute(tab: string | number) {
  if (tab === 'WhaleFlow') {
    pointStayRouteStore.registerRoute('whaleFlow')
    return
  }
  if (tab === 'FundFlowHistory') {
    pointStayRouteStore.registerRoute('fundFlowHistory')
    return
  }
  pointStayRouteStore.registerRoute(null)
}

watch(
  () => props.initialTab,
  tab => {
    if (tab && tabs.some(item => item.value === tab)) {
      currentTab.value = tab
    }
  },
  { immediate: true }
)

watch(currentTab, tab => {
  syncStayRoute(tab)
}, { immediate: true })

onShow(() => {
  syncStayRoute(currentTab.value)
})

onHide(() => {
  pointStayRouteStore.registerRoute(null)
})

onUnmounted(() => {
  pointStayRouteStore.clearRouteIfMatches('whaleFlow', 'fundFlowHistory')
})
const currentComponent = computed(() => tabs.find(tab => tab.value === currentTab.value)?.component)
const renderSet = reactive(new Set())

watchEffect(() => {
  renderSet.add(currentTab.value)
})
</script>

<template>
  <view class="fund-flow">
    <Tabs v-model="currentTab" :options="tabs" size="small" :font-size-transition="false" />
    <view class="flex-1 h-full overflow-hidden">
      <FadeTransition>
        <component :is="currentComponent" v-if="renderSet.has(currentTab)" />
      </FadeTransition>
    </view>
  </view>
</template>

<style lang="less" scoped>
.fund-flow {
  height: 100%;
  padding: 8rpx 32rpx 0;
  display: flex;
  flex-direction: column;
}
</style>
