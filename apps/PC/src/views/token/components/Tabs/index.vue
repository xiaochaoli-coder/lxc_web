<script setup lang="ts">
import type { StorageValueType } from '@valulu/enums'
import { StorageKeyType } from '@valulu/enums'
import { useLocalStorage, watchDebounced } from '@vueuse/core'
import { moveArrayElement, useSortable } from '@vueuse/integrations/useSortable'
import { useAppStore } from '@/stores/app'
import { analytics } from '@/utils/analytics'
import * as InjectionKeys from '../../injectionKeys'
import Sentiment from '../Sentiment/index.vue'
import CostChart from './CostChart.vue'
import EntrustedTrade from './EntrustedTrade.vue'
import Fund from './Fund.vue'
import FundHistory from './FundHistory.vue'
import OnChainHoldings from './OnChainHoldings/index.vue'
import { moveItemInArray, sortByCachedOrder } from './tabOrder'
import TokenLiquid from './TokenLiquid.vue'
import VolumeHistory from './VolumeHistory.vue'

const coinInfo = inject(InjectionKeys.coinInfo)
const appStore = useAppStore()

enum PrimaryTab {
  MY_TRADE = 'myTrade',
  FUND_DATA = 'fundData',
  ON_CHAIN_DATA = 'onChainData',
  MARKET_SENTIMENT = 'marketSentiment'
}

enum ContentTab {
  FUND = 'fund',
  FUND_HISTORY = 'fundHistory',
  VOLUME_HISTORY = 'volumeHistory',
  MAIN_COST = 'mainCost',
  ON_CHAIN_HOLDINGS = 'onChainHoldings',
  TOKEN_LIQUID = 'tokenLiquid',
  ENTRUSTED_TRADE = 'entrustedTrade',
  MARKET_SENTIMENT = 'marketSentiment'
}

const FUND_CONTENT_TABS = [
  ContentTab.FUND,
  ContentTab.FUND_HISTORY,
  ContentTab.VOLUME_HISTORY
] as const

const ON_CHAIN_CONTENT_TABS = [
  ContentTab.MAIN_COST,
  ContentTab.ON_CHAIN_HOLDINGS,
  ContentTab.TOKEN_LIQUID
] as const

interface ContentTabItem {
  type: ContentTab
  name: string
  show?: () => boolean
}

interface PrimaryTabItem {
  type: PrimaryTab
  name: string
  contentType?: ContentTab
  children?: ContentTabItem[]
}

const tokenHistory = useLocalStorage<
  StorageValueType[StorageKeyType.TOKEN_HISTORY]
>(StorageKeyType.TOKEN_HISTORY, [])

const tabOrderCache = useLocalStorage<
  StorageValueType[StorageKeyType.TOKEN_TABS_ORDER]
>(StorageKeyType.TOKEN_TABS_ORDER, {
  primary: [],
  secondary: {}
})

const contentTabDefs = computed<ContentTabItem[]>(() => [
  {
    type: ContentTab.FUND,
    name: $t('token.fundAccumulation'),
    // coinInfo 未就绪时不可见，避免切币间隙误挂载动态菜单
    show: () => !!coinInfo?.value && !coinInfo.value.isCmc
  },
  {
    type: ContentTab.FUND_HISTORY,
    name: $t('token.fundHistory'),
    show: () => !!coinInfo?.value && !coinInfo.value.isCmc
  },
  {
    type: ContentTab.VOLUME_HISTORY,
    name: $t('token.volumeHistory'),
    show: () => !!coinInfo?.value && !coinInfo.value.isCmc
  },
  {
    type: ContentTab.MAIN_COST,
    name: $t('token.averageCost'),
    show: () => !!coinInfo?.value?.costChart
  },
  {
    type: ContentTab.ON_CHAIN_HOLDINGS,
    name: $t('token.onChainHoldings'),
    show: () =>
      !!coinInfo?.value?.contractAddresses
      && coinInfo.value.contractAddresses.length > 0
  },
  {
    type: ContentTab.TOKEN_LIQUID,
    name: $t('token.tokenFlow'),
    show: () =>
      !!coinInfo?.value?.contractAddresses
      && coinInfo.value.contractAddresses.length > 0
  },
  {
    type: ContentTab.ENTRUSTED_TRADE,
    name: $t('token.myTrade')
  },
  {
    type: ContentTab.MARKET_SENTIMENT,
    name: $t('token.marketSentiment')
  }
])

const visibleContentTabs = computed(() => {
  return contentTabDefs.value.filter(item => !item.show || item.show())
})

/** 先根据代币信息算出当前可见一级菜单，再按缓存恢复顺序 */
function buildPrimaryTabsFromVisible(): PrimaryTabItem[] {
  const visible = visibleContentTabs.value
  const fundChildren = visible.filter(item =>
    (FUND_CONTENT_TABS as readonly ContentTab[]).includes(item.type)
  )
  const onChainChildren = visible.filter(item =>
    (ON_CHAIN_CONTENT_TABS as readonly ContentTab[]).includes(item.type)
  )

  const tabs: PrimaryTabItem[] = [
    {
      type: PrimaryTab.MY_TRADE,
      name: $t('token.myTrade'),
      contentType: ContentTab.ENTRUSTED_TRADE
    }
  ]

  if (fundChildren.length) {
    tabs.push({
      type: PrimaryTab.FUND_DATA,
      name: $t('token.fundData'),
      children: fundChildren
    })
  }

  if (onChainChildren.length) {
    tabs.push({
      type: PrimaryTab.ON_CHAIN_DATA,
      name: $t('token.onChainData'),
      children: onChainChildren
    })
  }

  tabs.push(
    {
      type: PrimaryTab.MARKET_SENTIMENT,
      name: $t('token.marketSentiment'),
      contentType: ContentTab.MARKET_SENTIMENT
    }
  )

  return tabs
}

const primaryTabsList = ref<PrimaryTabItem[]>([])
const primarySortRef = useTemplateRef<HTMLElement>('primarySort')

function rebuildPrimaryTabs() {
  const baseTabs = buildPrimaryTabsFromVisible().map(tab => {
    if (!tab.children?.length)
      return { ...tab }

    return {
      ...tab,
      children: sortByCachedOrder(
        [...tab.children],
        tabOrderCache.value.secondary[tab.type],
        item => item.type
      )
    }
  })

  primaryTabsList.value = sortByCachedOrder(
    baseTabs,
    tabOrderCache.value.primary,
    item => item.type
  )
}

/** 仅依赖会影响动态菜单的字段，避免行情等无关字段触发重建 */
const tabVisibilityKey = computed(() => [
  coinInfo?.value?.keyword ?? '',
  coinInfo?.value?.isCmc ? 1 : 0,
  coinInfo?.value?.costChart ? 1 : 0,
  (coinInfo?.value?.contractAddresses?.length ?? 0) > 0 ? 1 : 0
].join(':'))

const activePrimary = ref(PrimaryTab.MY_TRADE)
const activeContent = ref(ContentTab.ENTRUSTED_TRADE)

const secondaryTabs = computed(() => {
  return primaryTabsList.value.find(item => item.type === activePrimary.value)?.children ?? []
})

function isContentVisible(type: ContentTab) {
  return visibleContentTabs.value.some(item => item.type === type)
}

function getPrimaryByContent(content: ContentTab): PrimaryTab {
  if ((FUND_CONTENT_TABS as readonly ContentTab[]).includes(content))
    return PrimaryTab.FUND_DATA
  if ((ON_CHAIN_CONTENT_TABS as readonly ContentTab[]).includes(content))
    return PrimaryTab.ON_CHAIN_DATA
  if (content === ContentTab.MARKET_SENTIMENT)
    return PrimaryTab.MARKET_SENTIMENT
  return PrimaryTab.MY_TRADE
}

function persistActiveContent(tab: ContentTab) {
  const curToken = tokenHistory.value.find(
    item => item.keyword === coinInfo?.value?.keyword
  )
  curToken && (curToken.lastActiveTab = tab)
}

function selectFirstTabs(tabs: PrimaryTabItem[]) {
  const firstPrimary = tabs[0]
  if (!firstPrimary) {
    activePrimary.value = PrimaryTab.MY_TRADE
    activeContent.value = ContentTab.ENTRUSTED_TRADE
    return
  }

  activePrimary.value = firstPrimary.type
  if (firstPrimary.children?.length)
    activeContent.value = firstPrimary.children[0].type
  else if (firstPrimary.contentType)
    activeContent.value = firstPrimary.contentType

  persistActiveContent(activeContent.value)
}

function ensureActiveTabsValid(tabs: PrimaryTabItem[]) {
  const currentPrimary = tabs.find(item => item.type === activePrimary.value)
  if (!currentPrimary) {
    selectFirstTabs(tabs)
    return
  }

  if (currentPrimary.children?.length) {
    const kept = currentPrimary.children.some(child => child.type === activeContent.value)
    if (!kept)
      activeContent.value = currentPrimary.children[0].type
    return
  }

  if (currentPrimary.contentType)
    activeContent.value = currentPrimary.contentType
}

function changeContent(tab: ContentTab | string | number) {
  const contentTab = tab as ContentTab
  if (!isContentVisible(contentTab))
    return
  activeContent.value = contentTab
  activePrimary.value = getPrimaryByContent(contentTab)
  persistActiveContent(contentTab)
}

function handleDragSort({ currentIndex, targetIndex }: { currentIndex: number, targetIndex: number }) {
  const primaryIndex = primaryTabsList.value.findIndex(item => item.type === activePrimary.value)
  if (primaryIndex < 0)
    return

  const primaryTab = primaryTabsList.value[primaryIndex]
  if (!primaryTab.children?.length)
    return

  const nextChildren = moveItemInArray(primaryTab.children, currentIndex, targetIndex)
  primaryTabsList.value[primaryIndex] = {
    ...primaryTab,
    children: nextChildren
  }

  tabOrderCache.value = {
    ...tabOrderCache.value,
    secondary: {
      ...tabOrderCache.value.secondary,
      [activePrimary.value]: nextChildren.map(item => item.type)
    }
  }
}

/**
 * 拖拽换位后，mouseup 可能不会触发 click；
 * 若一直拦截下一次 click，会出现必须再点一次才能切换。
 */
let ignorePrimaryClick = false
let ignorePrimaryClickTimer = 0

function changePrimary(item: PrimaryTabItem) {
  if (ignorePrimaryClick)
    return

  activePrimary.value = item.type

  if (item.children?.length) {
    changeContent(item.children[0].type)
    return
  }

  if (item.contentType)
    changeContent(item.contentType)
}

function markIgnorePrimaryClick() {
  ignorePrimaryClick = true
  window.clearTimeout(ignorePrimaryClickTimer)
  ignorePrimaryClickTimer = window.setTimeout(() => {
    ignorePrimaryClick = false
  }, 100)
}

useSortable(primarySortRef, primaryTabsList, {
  animation: 420,
  easing: 'cubic-bezier(0.2, 0, 0, 1)',
  direction: 'horizontal',
  draggable: '.primary-tabs__item',
  ghostClass: 'primary-tabs__ghost',
  chosenClass: 'primary-tabs__chosen',
  forceFallback: true,
  fallbackOnBody: true,
  fallbackClass: 'primary-tabs__fallback',
  fallbackTolerance: 3,
  swapThreshold: 0.65,
  onStart() {
    primarySortRef.value?.classList.add('is-sorting')
  },
  onEnd(e) {
    primarySortRef.value?.classList.remove('is-sorting')
    if (e.oldIndex !== e.newIndex)
      markIgnorePrimaryClick()
  },
  onUpdate(e) {
    moveArrayElement(primaryTabsList, e.oldIndex!, e.newIndex!, e)
    nextTick(() => {
      tabOrderCache.value = {
        ...tabOrderCache.value,
        primary: primaryTabsList.value.map(item => item.type)
      }
    })
  }
})

watch(
  tabVisibilityKey,
  () => {
    rebuildPrimaryTabs()
    // 代币或可见菜单变化后，再按最新顺序选中第一个，避免旧动态 Tab 残留渲染
    selectFirstTabs(primaryTabsList.value)
  },
  { immediate: true }
)

watch(primaryTabsList, tabs => {
  // 拖拽重排后仅校正失效选中，不强制跳回第一项
  if (!tabs.length)
    return
  ensureActiveTabsValid(tabs)
})

watchDebounced(activeContent, value => {
  analytics.track('token_detail', {
    url: location.href,
    url_path: location.pathname,
    detail_tab_type: value
  })
}, { immediate: true, debounce: 500 })

onUnmounted(() => {
  window.clearTimeout(ignorePrimaryClickTimer)
})
</script>

<template>
  <div class="tabs-panel">
    <div ref="primarySort" class="primary-tabs m-b-16px flex items-center gap-8px flex-wrap">
      <button
        v-for="item in primaryTabsList"
        :key="item.type"
        type="button"
        class="primary-tabs__item text-caption-1b"
        :class="activePrimary === item.type && 'is-active'"
        @click="changePrimary(item)"
      >
        <span>{{ item.name }}</span>
        <v-svg-icon
          class="sort-icon"
          icon="HamburgerMenu1"
          size="14px"
          :color="activePrimary === item.type ? appStore.semanticColor.static.white : appStore.semanticColor.icon['brand-1']"
        />
      </button>
    </div>

    <div v-if="secondaryTabs.length" class="m-b-16px">
      <t-tabs
        :value="activeContent"
        class="token-sub-tabs"
        drag-sort
        @drag-sort="handleDragSort"
        @change="changeContent"
      >
        <t-tab-panel
          v-for="item in secondaryTabs"
          :key="item.type"
          :value="item.type"
          :label="item.name"
        />
      </t-tabs>
    </div>

    <div :key="coinInfo?.keyword ?? 'empty'" class="content">
      <Fund v-if="activeContent === ContentTab.FUND && isContentVisible(ContentTab.FUND)" />
      <FundHistory v-if="activeContent === ContentTab.FUND_HISTORY && isContentVisible(ContentTab.FUND_HISTORY)" />
      <VolumeHistory v-if="activeContent === ContentTab.VOLUME_HISTORY && isContentVisible(ContentTab.VOLUME_HISTORY)" />
      <OnChainHoldings v-if="activeContent === ContentTab.ON_CHAIN_HOLDINGS && isContentVisible(ContentTab.ON_CHAIN_HOLDINGS)" />
      <CostChart v-if="activeContent === ContentTab.MAIN_COST && isContentVisible(ContentTab.MAIN_COST)" />
      <TokenLiquid v-if="activeContent === ContentTab.TOKEN_LIQUID && isContentVisible(ContentTab.TOKEN_LIQUID)" />
      <EntrustedTrade v-if="activeContent === ContentTab.ENTRUSTED_TRADE && isContentVisible(ContentTab.ENTRUSTED_TRADE)" />
      <Sentiment v-if="activeContent === ContentTab.MARKET_SENTIMENT && isContentVisible(ContentTab.MARKET_SENTIMENT)" class="h-full" />
    </div>
  </div>
</template>

<style scoped lang="less">
@import '@/styles/mixin.less';

.tabs-panel {
  height: 100%;
  padding: 16px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.primary-tabs {
  &.is-sorting {
    .primary-tabs__item {
      // 只保留 transform，交给 Sortable 做平移动画
      transition: transform 420ms cubic-bezier(0.2, 0, 0, 1) !important;
    }
  }

  &__item {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    height: 32px;
    padding: 0 6px 0 24px;
    border: 1px solid var(--v-border-200);
    background: transparent;
    color: var(--v-text-500);
    cursor: grab;
    user-select: none;
    white-space: nowrap;
    will-change: transform;
    box-sizing: border-box;

    &.is-active {
      border-color: var(--v-bg-brand-1);
      background: var(--v-bg-brand-1);
      color: var(--v-text-static-0, #fff);
    }

    .sort-icon {
      flex-shrink: 0;
      opacity: 0;
      transition: opacity 0.2s ease;
    }

    &:hover .sort-icon,
    &.primary-tabs__chosen .sort-icon {
      opacity: 1;
    }

    &:active {
      cursor: grabbing;
    }
  }

  // 列表内占位：保留文案，虚线描边提示落点
  &__ghost {
    opacity: 0.55 !important;
    border-style: dashed !important;
    box-shadow: none !important;

    .sort-icon {
      opacity: 1 !important;
    }
  }
}

.content {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  .scrollbar();
}

.token-sub-tabs {
  :deep(.t-tabs__header) {
    margin-bottom: 0;
  }

  :deep(.t-tabs__nav-item) {
    color: var(--v-text-500);
  }

  :deep(.t-tabs__nav-item.t-is-active) {
    color: var(--v-text-950);
  }

  :deep(.t-tabs__nav-item-wrapper) {
    padding: 0px !important;
  }

  :deep(.t-tabs__nav-container::after) {
    display: none !important;
  }
}
</style>

<!-- fallback 克隆挂到 body，需非 scoped -->
<style lang="less">
.primary-tabs__fallback {
  display: inline-flex !important;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 32px;
  padding: 0 6px 0 24px;
  border: 1px solid var(--v-bg-brand-1);
  background: var(--v-bg-brand-1) !important;
  color: var(--v-text-static-0, #fff) !important;
  cursor: grabbing !important;
  opacity: 1 !important;
  z-index: 9999 !important;
  pointer-events: none !important;
  box-shadow: 0 8px 24px rgba(14, 18, 27, 0.2) !important;
  transform: scale(1.04);
  white-space: nowrap;
  box-sizing: border-box;

  .sort-icon {
    opacity: 1 !important;
  }
}

.primary-tabs__fallback:not(.is-active) {
  border-color: var(--v-border-200);
  background: var(--v-bg-000) !important;
  color: var(--v-text-500) !important;
  box-shadow: 0 8px 24px rgba(14, 18, 27, 0.16) !important;
}
</style>
