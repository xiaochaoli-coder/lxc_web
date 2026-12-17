<script setup lang="tsx">
import { useAnalyticsPageTrackingStore } from '@/stores/analyticsPageTracking'
import { $t } from '@/utils'
import LongInflowAlert from './components/LongInflowAlert.vue'
import LongOrShort from './components/LongOrShort.vue'

defineOptions({
  name: 'AITrackingHistory'
})

definePage({
  layout: false
})

const tabs = [
  { title: $t('route.LongInflowAlert'), key: 'LongInflowAlert', component: LongInflowAlert },
  { title: $t('route.Long'), key: 'Long', component: () => <LongOrShort type={1} /> },
  { title: $t('route.Short'), key: 'Short', component: <LongOrShort type={2} /> }
]

const renderSet = reactive(new Set())

const currentTab = ref<number | string>(0)

watchEffect(() => {
  renderSet.add(currentTab.value)
})

onLoad(options => {
  if (!options) return
  const { tab } = options
  if (!tabs.map(v => v.key).includes(tab)) return
  currentTab.value = tab
})

const analyticsPageTrackingStore = useAnalyticsPageTrackingStore()
onShow(() => {
  analyticsPageTrackingStore.routerTracker.track({
    urlPath: '/AITrackingHistory',
    title: 'AITrackingHistory'
  })
})
</script>

<template>
  <uni-layout name="default">
    <template #title>
      {{ $t('route.AITrackingHistory') }}
    </template>
    <view class="AI-tracking-log">
      <wd-tabs v-model="currentTab" custom-class="tabs" animated slidable="always">
        <wd-tab v-for="item in tabs" :key="item.key" :name="item.key" :title="item.title">
          <scroll-view class="h-full" :scroll-y="true">
            <component :is="item.component" v-if="renderSet.has(item.key)" />
          </scroll-view>
        </wd-tab>
      </wd-tabs>
    </view>
  </uni-layout>
</template>

<style scoped lang="less">
.AI-tracking-log {
  height: 100%;

  .tabs {
    height: 100%;

    :deep(.wd-tabs__container) {
      height: calc(100% - var(--tabs-nav-height));
    }

    :deep(.wd-tab__body) {
      height: 100%;
    }
  }
}
</style>
