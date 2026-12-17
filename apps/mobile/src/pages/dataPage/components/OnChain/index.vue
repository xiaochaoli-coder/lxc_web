<script setup lang="ts">
import Tabs from '@/components/Tabs'
import { FadeTransition } from '@/components/Transition'
import { usePointStayRouteStore } from '@/stores/pointStayRoute'
import MainCost from './components/MainCost.vue'
import TokenFlow from './components/TokenFlow.vue'

const props = defineProps<{
  initialTab?: string | number
}>()

const pointStayRouteStore = usePointStayRouteStore()

const tabs: Array<{
  label: string
  value: string | number
  component: any
}> = [
  { label: $t('route.MainCost'), value: 1, component: MainCost },
  { label: $t('route.TokenFlow'), value: 2, component: TokenFlow }
]
const currentTab = ref<number>(1)

watch(
  () => typeof props.initialTab === 'number' ? props.initialTab : Number(props.initialTab),
  tab => {
    if (tab && tabs.some(item => item.value === tab)) {
      currentTab.value = tab
    }
  },
  { immediate: true }
)

function syncStayRoute(tab: number) {
  if (tab === 1) {
    pointStayRouteStore.registerRoute('mainCost')
    return
  }
  pointStayRouteStore.registerRoute(null)
}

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
  pointStayRouteStore.clearRouteIfMatches('mainCost')
})
const currentComponent = computed(() => tabs.find(tab => tab.value === currentTab.value)?.component)
const renderSet = reactive(new Set())

watchEffect(() => {
  renderSet.add(currentTab.value)
})
</script>

<template>
  <view class="on-chain">
    <Tabs v-model="currentTab" :options="tabs" size="small" :font-size-transition="false" />
    <view class="flex-1">
      <FadeTransition>
        <component :is="currentComponent" v-if="renderSet.has(currentTab)" />
      </FadeTransition>
    </view>
  </view>
</template>

<style scoped lang="less">
.on-chain {
  height: 100%;
  padding: 8rpx 32rpx 0;
  display: flex;
  flex-direction: column;
}
</style>
