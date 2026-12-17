<script setup lang="ts">
import type { Component } from 'vue'
import { triggerRefreshPagingScroll } from '@/components/Refresh'
import { useUserStore } from '@/stores/user'
import { $t } from '@/utils'
import { showLoginDialog } from '@/utils/alova'
import APIs from './components/APIs.vue'
import History from './components/History.vue'
import Overview from './components/Overview/index.vue'

type TradeApiTab = 'overview' | 'api' | 'history'

interface ScrollViewScrollEvent {
  detail: { scrollTop: number }
}

definePage({
  layout: false
})

const userStore = useUserStore()
const tabs = [
  { title: $t('route.assetOverview'), key: 'overview', component: Overview },
  { title: $t('route.APIManagement'), key: 'api', component: APIs },
  { title: $t('route.TradeHistory'), key: 'history', component: History }
] satisfies Array<{ title: string, key: TradeApiTab, component: Component }>

const renderSet = reactive(new Set<TradeApiTab>())
const currentTab = ref<TradeApiTab>('overview')

watchEffect(() => {
  renderSet.add(currentTab.value)
})

function handleTabContentScroll(event: ScrollViewScrollEvent) {
  triggerRefreshPagingScroll({ scrollTop: event.detail.scrollTop })
}

onLoad(options => {
  const tab = options?.tab
  if (typeof tab === 'string' && tabs.some(item => item.key === tab)) {
    currentTab.value = tab as TradeApiTab
  }
})

onShow(() => {
  if (!userStore.isLogin) {
    showLoginDialog()
  }
})
</script>

<template>
  <uni-layout name="default">
    <template #title>
      {{ $t('route.TradeAPI') }}
    </template>
    <view class="trade-api">
      <wd-tabs v-model="currentTab" custom-class="tabs trade-api-tabs" animated slidable="always">
        <wd-tab v-for="item in tabs" :key="item.key" :name="item.key" :title="item.title">
          <scroll-view class="h-full" :scroll-y="true" @scroll="handleTabContentScroll">
            <component :is="item.component" v-if="renderSet.has(item.key)" />
          </scroll-view>
        </wd-tab>
      </wd-tabs>
    </view>
  </uni-layout>
</template>

<style scoped lang="less">
.trade-api {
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
