<script setup lang="ts">
import Tabs from '@/components/Tabs'
import { FadeTransition } from '@/components/Transition'
import TopGainers from './components/TopGainers.vue'
import TopLosers from './components/TopLosers.vue'

const tabs: Array<{
  label: string
  value: string | number
  component: any
}> = [
  { label: $t('route.TopGainers'), value: 1, component: TopGainers },
  { label: $t('route.TopLosers'), value: 2, component: TopLosers }
]
const currentTab = ref<number>(1)
const currentComponent = computed(() => tabs.find(tab => tab.value === currentTab.value)?.component)
const renderSet = reactive(new Set())

watchEffect(() => {
  renderSet.add(currentTab.value)
})
</script>

<template>
  <view class="top-lists">
    <Tabs v-model="currentTab" :options="tabs" size="small" :font-size-transition="false" />
    <view class="flex-1">
      <FadeTransition>
        <component :is="currentComponent" v-if="renderSet.has(currentTab)" />
      </FadeTransition>
    </view>
  </view>
</template>

<style scoped lang="less">
.top-lists {
  height: 100%;
  padding: 8rpx 32rpx 0;
  display: flex;
  flex-direction: column;
}
</style>
