<script setup lang="ts">
import { FadeTransition } from '@/components/Transition'
import { useChildrenPage } from '@/hooks/useChildrenPage'
import { usePointStayRouteStore } from '@/stores/pointStayRoute'
import FundFlow from './components/FundFlow'
import OnChain from './components/OnChain'
import TopLists from './components/TopLists'

definePage({
  layout: false
})

const SUB_TAB_PAGES = [
  { name: 'TopLists', value: 'TopLists', component: TopLists },
  { name: 'OnChain', value: 'OnChain', component: OnChain },
  { name: 'FundFlow', value: 'FundFlow', component: FundFlow }
]

type SubTab = typeof SUB_TAB_PAGES[number]['value']

function resolveSubTab(tab?: string): SubTab {
  if (tab && SUB_TAB_PAGES.some(page => page.value === tab))
    return tab as SubTab
  return SUB_TAB_PAGES[0].value
}

const { currentPage, options, componentPage, lazyComponent } = useChildrenPage(SUB_TAB_PAGES, 'TopLists')

const fundFlowTab = ref<string>()
const onChainTab = ref<number>()

onLoad(options => {
  currentPage.value = resolveSubTab(options?.tab)
  fundFlowTab.value = options?.fundFlowTab

  const parsedOnChainTab = Number(options?.onChainTab)
  onChainTab.value = [1, 2].includes(parsedOnChainTab) ? parsedOnChainTab : undefined
})

const pointStayRouteStore = usePointStayRouteStore()

watch(currentPage, page => {
  if (page !== 'FundFlow')
    pointStayRouteStore.clearRouteIfMatches('whaleFlow', 'fundFlowHistory')
  if (page !== 'OnChain')
    pointStayRouteStore.clearRouteIfMatches('mainCost')
})
</script>

<template>
  <uni-layout name="default" :refresh="false">
    <template #title>
      {{ $t('route.Data') }}
    </template>
    <view class="data">
      <wd-tabs
        v-model="currentPage"
        custom-class="primary-tabs"
        animated
        slidable="always"
      >
        <wd-tab
          v-for="item in options"
          :key="item.value"
          :title="item.label"
          :name="item.value"
        />
      </wd-tabs>
      <view class="data-content">
        <FadeTransition>
          <component
            :is="componentPage"
            v-if="lazyComponent.has(currentPage)"
            :initial-tab="currentPage === 'FundFlow' ? fundFlowTab : onChainTab"
          />
        </FadeTransition>
      </view>
    </view>
  </uni-layout>
</template>

<style lang="less" scoped>
.data {
  height: 100%;
  display: flex;
  flex-direction: column;

  .primary-tabs {
    width: 100%;

    :deep(.wd-tabs__nav) {
      border-bottom: none;
    }

    :deep(.wd-tabs__container) {
      display: none;
    }
  }

  &-content {
    flex: 1;
    overflow: hidden;
  }
}
</style>
