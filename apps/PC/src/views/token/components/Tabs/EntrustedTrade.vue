<script setup lang="ts">
import type { TradeApiOverviewPageResult } from '@valulu/api/tradeApi'
import type { TradeType } from '@valulu/api/tradeOrder'
import type { StorageValueType } from '@valulu/enums'
import type { SelectOption } from 'tdesign-vue-next'
import { api_getFuturesPositionsByToken, api_getTradeApiList } from '@valulu/api/tradeApi'
import { api_getTradeOrderActive } from '@valulu/api/tradeOrder'
import { StorageKeyType } from '@valulu/enums'
import { useLocalStorage, useStorage } from '@vueuse/core'
import { moveArrayElement, useSortable } from '@vueuse/integrations/useSortable'
import { useRequest } from 'alova/client'
import dayjs from 'dayjs'
import { SkeletonText } from '@/components/Skeleton'
import SvgIcon from '@/components/SvgIcon'
import { FadeTransition } from '@/components/Transition'
import VIPMaskTip from '@/components/VIPMask/VIPMaskTip.vue'
import { useAppStore } from '@/stores/app'
import { useTradeOrderWsStore } from '@/stores/tradeOrderWs'
import { useUserStore } from '@/stores/user'
import { TRADE_DIALOG_EXCHANGE } from '@/views/user/tradeApi/components/TradeDialog/config'
import AssetsHoldingPanel from '@/views/user/tradeApi/history/components/AssetsHoldingPanel.vue'
import ContractFillsTable from '@/views/user/tradeApi/history/components/ContractFillsTable.vue'
import ContractPositionPanel from '@/views/user/tradeApi/history/components/ContractPositionPanel.vue'
import CurrentTable from '@/views/user/tradeApi/history/components/CurrentTable.vue'
import HistoryPositionPanel from '@/views/user/tradeApi/history/components/HistoryPositionPanel.vue'
import HistoryTable from '@/views/user/tradeApi/history/components/HistoryTable.vue'
import {
  normalizeTradeCredentialFilterOptions,
  resolveTradeCredentialFilterSelection
} from '@/views/user/tradeApi/history/components/tradeCredentialFilterOptions'
import * as InjectionKeys from '../../injectionKeys'
import { sortByCachedOrder } from './tabOrder'
import TradeApiEmptyGuide from './TradeApiEmptyGuide.vue'

enum SubTab {
  POSITION = 'position',
  CURRENT = 'current',
  HISTORY = 'history',
  HISTORY_POSITION = 'historyPosition',
  FILLS = 'fills',
  ASSETS = 'assets'
}

/** 与 Tabs 一级菜单 myTrade 对应，二级顺序写入同一缓存 */
const MY_TRADE_PRIMARY_KEY = 'myTrade'

type TradeMode = 'spot' | 'contract'

interface SubTabOption {
  label: string
  value: SubTab
  contractOnly: boolean
}

/** 资产菜单暂隐，后续调整后再打开 */
const SHOW_ASSETS_TAB = false

const coinInfo = inject(InjectionKeys.coinInfo)
const appStore = useAppStore()
const tradeOrderWsStore = useTradeOrderWsStore()
const userStore = useUserStore()
const router = useRouter()

const ONLY_SHOW_CURRENT_STORAGE_KEY = 'token-entrusted-trade-only-show-current'

const tabOrderCache = useLocalStorage<
  StorageValueType[StorageKeyType.TOKEN_TABS_ORDER]
>(StorageKeyType.TOKEN_TABS_ORDER, {
  primary: [],
  secondary: {}
})

const tradeMode = ref<TradeMode>('contract')
const credentialId = ref('')
const onlyShowCurrent = useStorage(ONLY_SHOW_CURRENT_STORAGE_KEY, true)
const activeSubTab = ref(SubTab.POSITION)
const updatedAt = ref<number | null>(null)
const positionCount = ref(0)
const currentOrderCount = ref(0)
const refreshSpinning = ref(false)
const subTabList = ref<SubTabOption[]>([])

const credentialList = ref<TradeApiOverviewPageResult[]>([])
const credentialOptions = computed<SelectOption[]>(() =>
  normalizeTradeCredentialFilterOptions(credentialList.value, {
    includeOther: false
  }) as SelectOption[]
)
const showOnlyShowCurrent = computed(() => {
  return activeSubTab.value !== SubTab.ASSETS
})

const currentVsTokenId = computed(() => coinInfo?.value?.keyword)
const filterVsTokenId = computed(() =>
  onlyShowCurrent.value ? currentVsTokenId.value : void 0
)

/** 现货|合约仅影响当前委托 / 历史委托 / 成交明细 / 资产 */
const filterTradeType = computed<TradeType>(() =>
  tradeMode.value === 'spot' ? 1 : 2
)

const updatedAtText = computed(() => {
  if (!updatedAt.value)
    return '--'
  return dayjs(updatedAt.value).format('YYYY/MM/DD HH:mm:ss')
})

function buildFilteredSubTabs(): SubTabOption[] {
  const options: SubTabOption[] = [
    { label: `${$t('token.positions')} (${positionCount.value})`, value: SubTab.POSITION, contractOnly: true },
    { label: `${$t('token.currentEntrust')} (${currentOrderCount.value})`, value: SubTab.CURRENT, contractOnly: false },
    { label: $t('token.historyEntrust'), value: SubTab.HISTORY, contractOnly: false },
    { label: $t('token.historyPositions'), value: SubTab.HISTORY_POSITION, contractOnly: true },
    { label: $t('token.tradeFills'), value: SubTab.FILLS, contractOnly: false },
    { label: $t('token.assets'), value: SubTab.ASSETS, contractOnly: false }
  ]

  return options.filter(item => {
    if (!SHOW_ASSETS_TAB && item.value === SubTab.ASSETS)
      return false
    if (tradeMode.value === 'contract')
      return true
    return !item.contractOnly
  })
}

function selectFirstSubTab() {
  activeSubTab.value = subTabList.value[0]?.value ?? SubTab.CURRENT
}

function rebuildSubTabs() {
  const filtered = buildFilteredSubTabs()
  subTabList.value = sortByCachedOrder(
    filtered,
    tabOrderCache.value.secondary[MY_TRADE_PRIMARY_KEY],
    item => item.value
  )

  if (!subTabList.value.some(item => item.value === activeSubTab.value))
    selectFirstSubTab()
}

watch(
  [tradeMode, positionCount, currentOrderCount, () => appStore.locale],
  ([nextMode], prevSources) => {
    rebuildSubTabs()
    // 现货/合约子菜单集合不同，切换时始终回到当前列表第一项，不沿用上一模式的选中项
    if (prevSources && nextMode !== prevSources[0])
      selectFirstSubTab()
  },
  { immediate: true }
)

// 首次按缓存顺序选中第一个二级菜单（避免写死仓位）
selectFirstSubTab()

const subTabSortRef = useTemplateRef<HTMLElement>('subTabSort')
const currentTableRef = useTemplateRef<InstanceType<typeof CurrentTable>>('currentTable')
const historyTableRef = useTemplateRef<InstanceType<typeof HistoryTable>>('historyTable')
const positionPanelRef = useTemplateRef<InstanceType<typeof ContractPositionPanel>>('positionPanel')
const historyPositionPanelRef = useTemplateRef<InstanceType<typeof HistoryPositionPanel>>('historyPositionPanel')
const fillsTableRef = useTemplateRef<InstanceType<typeof ContractFillsTable>>('fillsTable')
const assetsPanelRef = useTemplateRef<InstanceType<typeof AssetsHoldingPanel>>('assetsPanel')

const { loading: credentialListLoading, send: fetchCredentialList } = useRequest(
  () => api_getTradeApiList({ exchange: TRADE_DIALOG_EXCHANGE }),
  { immediate: false }
).onSuccess(({ data }) => {
  credentialList.value = data.list ?? []
  credentialId.value = resolveTradeCredentialFilterSelection(
    credentialList.value,
    credentialId.value,
    { includeOther: false }
  )
})

const { send: fetchPositionCount } = useRequest(
  () => api_getFuturesPositionsByToken({
    credentialId: Number(credentialId.value),
    vsTokenId: filterVsTokenId.value
  }),
  { immediate: false }
).onSuccess(({ data }) => {
  positionCount.value = Array.isArray(data) ? data.length : 0
}).onError(error => {
  console.error(error)
  positionCount.value = 0
})

function refreshPositionCount() {
  if (tradeMode.value !== 'contract' || !userStore.isLogin || !credentialId.value) {
    positionCount.value = 0
    return
  }

  fetchPositionCount()
}

const { send: fetchCurrentOrderCount } = useRequest(
  () => api_getTradeOrderActive({
    page: 1,
    pageSize: 1,
    credentialId: Number(credentialId.value),
    tradeType: filterTradeType.value,
    vsTokenId: filterVsTokenId.value
  }),
  { immediate: false }
).onSuccess(({ data }) => {
  currentOrderCount.value = data.total
}).onError(error => {
  console.error(error)
  currentOrderCount.value = 0
})

function refreshCurrentOrderCount() {
  if (!userStore.isLogin || !credentialId.value) {
    currentOrderCount.value = 0
    return
  }

  fetchCurrentOrderCount()
}

function handleOrderListRefresh() {
  if (activeSubTab.value !== SubTab.CURRENT)
    refreshCurrentOrderCount()

  if (activeSubTab.value !== SubTab.POSITION)
    refreshPositionCount()
}

function goToLogin() {
  router.push('/login')
}

function handleLoaded(payload: { total: number, updatedAt: number }) {
  updatedAt.value = payload.updatedAt
  if (activeSubTab.value === SubTab.POSITION)
    positionCount.value = payload.total
}

function handleCurrentOrderLoaded(payload: { total: number, updatedAt: number }) {
  updatedAt.value = payload.updatedAt
  currentOrderCount.value = payload.total
}

function refreshActivePanel() {
  refreshSpinning.value = true
  const panel = (() => {
    switch (activeSubTab.value) {
      case SubTab.POSITION:
        return positionPanelRef.value
      case SubTab.CURRENT:
        return currentTableRef.value
      case SubTab.HISTORY:
        return historyTableRef.value
      case SubTab.HISTORY_POSITION:
        return historyPositionPanelRef.value
      case SubTab.FILLS:
        return fillsTableRef.value
      case SubTab.ASSETS:
        return assetsPanelRef.value
      default:
        return null
    }
  })()

  Promise.resolve(panel?.refresh?.()).finally(() => {
    window.setTimeout(() => {
      refreshSpinning.value = false
    }, 400)
  })
}

function persistSubTabOrder() {
  tabOrderCache.value = {
    ...tabOrderCache.value,
    secondary: {
      ...tabOrderCache.value.secondary,
      [MY_TRADE_PRIMARY_KEY]: subTabList.value.map(item => item.value)
    }
  }
}

/**
 * 拖拽换位后，mouseup 可能不会触发 click；
 * 若一直拦截下一次 click，会出现必须再点一次才能切换。
 */
let ignoreSubTabClick = false
let ignoreSubTabClickTimer = 0

function changeSubTab(value: SubTab) {
  if (ignoreSubTabClick)
    return
  activeSubTab.value = value
}

function markIgnoreSubTabClick() {
  ignoreSubTabClick = true
  window.clearTimeout(ignoreSubTabClickTimer)
  ignoreSubTabClickTimer = window.setTimeout(() => {
    ignoreSubTabClick = false
  }, 100)
}

const subTabSortAnimation = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ? 0
  : 420

useSortable(subTabSortRef, subTabList, {
  animation: subTabSortAnimation,
  easing: 'cubic-bezier(0.2, 0, 0, 1)',
  direction: 'horizontal',
  watchElement: true,
  draggable: '.entrusted-sub-tabs__item',
  ghostClass: 'entrusted-sub-tabs__ghost',
  chosenClass: 'entrusted-sub-tabs__chosen',
  forceFallback: true,
  fallbackOnBody: true,
  fallbackClass: 'entrusted-sub-tabs__fallback',
  fallbackTolerance: 3,
  swapThreshold: 0.65,
  onStart() {
    subTabSortRef.value?.classList.add('is-sorting')
  },
  onEnd(e) {
    subTabSortRef.value?.classList.remove('is-sorting')
    if (e.oldIndex !== e.newIndex)
      markIgnoreSubTabClick()
  },
  onUpdate(e) {
    moveArrayElement(subTabList, e.oldIndex!, e.newIndex!, e)
    nextTick(() => persistSubTabOrder())
  }
})

let unsubscribeOrderListRefresh: (() => void) | undefined

onMounted(() => {
  unsubscribeOrderListRefresh = tradeOrderWsStore.subscribeOrderListRefresh(handleOrderListRefresh)
})

onUnmounted(() => {
  unsubscribeOrderListRefresh?.()
  window.clearTimeout(ignoreSubTabClickTimer)
})

watch(activeSubTab, () => {
  nextTick(() => refreshActivePanel())
})

watch(tradeMode, mode => {
  currentOrderCount.value = 0
  refreshCurrentOrderCount()
  if (mode === 'spot') {
    positionCount.value = 0
    return
  }

  // 从现货切回合约时，即使当前不在仓位 tab，也要刷新仓位数量角标
  refreshPositionCount()
})

watch(
  [credentialId, filterVsTokenId],
  () => {
    currentOrderCount.value = 0
    refreshCurrentOrderCount()
    if (tradeMode.value === 'contract')
      refreshPositionCount()
  }
)

watch(
  () => userStore.isLogin,
  isLogin => {
    if (!isLogin) {
      credentialList.value = []
      credentialId.value = ''
      positionCount.value = 0
      currentOrderCount.value = 0
      updatedAt.value = null
      return
    }
    fetchCredentialList()
  },
  { immediate: true }
)
</script>

<template>
  <div class="entrusted-trade">
    <VIPMaskTip v-if="!userStore.isLogin" @to-login="goToLogin" />

    <div
      v-else-if="credentialListLoading"
      class="flex flex-col gap-16px"
    >
      <div class="flex items-center justify-between gap-16px">
        <SkeletonText class="w-320px" font="text-body-3" />
        <SkeletonText class="w-240px" font="text-caption-1" />
      </div>
      <SkeletonText class="w-400px" font="text-body-3" />
      <SkeletonText class="w-full h-320px" font="text-body-3" />
    </div>

    <TradeApiEmptyGuide
      v-else-if="!credentialList.length"
      @success="fetchCredentialList"
    />

    <template v-else>
      <div class="entrusted-trade__filters flex items-center justify-between gap-16px mb-16px">
        <div class="flex items-center gap-12px min-w-0">
          <div class="trade-mode-switch">
            <button
              type="button"
              class="trade-mode-switch__item text-caption-1"
              :class="tradeMode === 'spot' && 'is-active'"
              @click="tradeMode = 'spot'"
            >
              {{ $t('common.spot') }}
            </button>
            <button
              type="button"
              class="trade-mode-switch__item text-caption-1"
              :class="tradeMode === 'contract' && 'is-active'"
              @click="tradeMode = 'contract'"
            >
              {{ $t('common.futures') }}
            </button>
          </div>
          <t-select
            v-model="credentialId"
            class="entrusted-trade__account-select"
            :disabled="!credentialOptions?.length"
            :options="credentialOptions"
            :placeholder="$t('token.tradeAccountPlaceholder')"
          />
        </div>

        <div class="only-show-current-wrapper flex items-center gap-24px shrink-0">
          <t-checkbox v-show="showOnlyShowCurrent" v-model="onlyShowCurrent">
            {{ $t('token.onlyShowCurrent') }}
          </t-checkbox>
          <div class="flex items-center gap-8px">
            <span class="text-caption-2 color-text-500">
              {{ $t('common.updateTime') }} | {{ updatedAtText }}
            </span>
            <SvgIcon
              class="cursor-pointer"
              icon="LineArrowSynchronize2"
              size="16"
              :color="appStore.semanticColor.icon['400']"
              :spin="refreshSpinning"
              @click="refreshActivePanel"
            />
          </div>
        </div>
      </div>

      <div
        ref="subTabSort"
        class="entrusted-sub-tabs m-b-16px"
        role="tablist"
      >
        <button
          v-for="item in subTabList"
          :key="item.value"
          type="button"
          role="tab"
          class="entrusted-sub-tabs__item text-caption-1"
          :class="activeSubTab === item.value && 'is-active'"
          :aria-selected="activeSubTab === item.value"
          @click="changeSubTab(item.value)"
        >
          <span class="entrusted-sub-tabs__label">{{ item.label }}</span>
          <span class="sort-icon">
            <SvgIcon
              icon="HamburgerMenu1"
              size="16"
              :color="appStore.semanticColor.icon['950']"
            />
          </span>
        </button>
      </div>

      <FadeTransition>
        <ContractPositionPanel
          v-if="activeSubTab === SubTab.POSITION"
          ref="positionPanel"
          :key="SubTab.POSITION"
          :vs-token-id="filterVsTokenId"
          :credential-id="credentialId"
          @loaded="handleLoaded"
        />
        <CurrentTable
          v-else-if="activeSubTab === SubTab.CURRENT"
          ref="currentTable"
          :key="SubTab.CURRENT"
          :vs-token-id="filterVsTokenId"
          :credential-id="credentialId"
          :trade-type="filterTradeType"
          @loaded="handleCurrentOrderLoaded"
        />
        <HistoryTable
          v-else-if="activeSubTab === SubTab.HISTORY"
          ref="historyTable"
          :key="SubTab.HISTORY"
          :vs-token-id="filterVsTokenId"
          :credential-id="credentialId"
          :trade-type="filterTradeType"
          @loaded="handleLoaded"
        />
        <HistoryPositionPanel
          v-else-if="activeSubTab === SubTab.HISTORY_POSITION"
          ref="historyPositionPanel"
          :key="SubTab.HISTORY_POSITION"
          :vs-token-id="filterVsTokenId"
          :credential-id="credentialId"
          @loaded="handleLoaded"
        />
        <ContractFillsTable
          v-else-if="activeSubTab === SubTab.FILLS"
          ref="fillsTable"
          :key="`${SubTab.FILLS}-${filterTradeType}`"
          :vs-token-id="filterVsTokenId"
          :credential-id="credentialId"
          :trade-type="filterTradeType"
          @loaded="handleLoaded"
        />
        <AssetsHoldingPanel
          v-else-if="activeSubTab === SubTab.ASSETS"
          ref="assetsPanel"
          :key="SubTab.ASSETS"
          :credential-id="credentialId"
          :trade-type="filterTradeType"
          @loaded="handleLoaded"
        />
      </FadeTransition>
    </template>
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

.trade-mode-switch {
  display: inline-flex;
  padding: 4px;
  background: var(--v-bg-150);
  flex-shrink: 0;
}
.only-show-current-wrapper {
  :deep(.t-checkbox__input) {
    width: 16px;
    height: 16px;
    &::after {
      left: 2px;
      top: 5px;
    }
  }
  :deep(.t-checkbox__label) {
    padding-left: 4px;
    font-size: 14px;
    line-height: 20px;
  }
}

.trade-mode-switch__item {
  min-width: 56px;
  height: 28px;
  padding: 0 12px;
  border: none;
  background: transparent;
  color: var(--v-text-500);
  cursor: pointer;

  &.is-active {
    background: var(--v-bg-000);
    color: var(--v-text-950);
    .text-caption-1b();
  }
}

.entrusted-trade__account-select {
  width: 220px;
}

.entrusted-sub-tabs {
  display: flex;
  align-items: center;
  min-height: 48px;
  overflow: visible;

  &.is-sorting {
    .entrusted-sub-tabs__item {
      transition: transform 420ms cubic-bezier(0.2, 0, 0, 1) !important;
    }

    // 只作用列表内占位，避免 ghost 样式套到 body 上的 fallback 克隆
    .entrusted-sub-tabs__item.entrusted-sub-tabs__ghost {
      opacity: 0.55;
      background: transparent;
      box-shadow: none;

      .sort-icon {
        opacity: 1;
      }
    }
  }

  &__item {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    height: 32px;
    padding: 0 8px;
    border: none;
    background: transparent;
    color: var(--v-text-500);
    cursor: grab;
    user-select: none;
    white-space: nowrap;
    will-change: transform;
    box-sizing: border-box;
    transition:
      color 0.2s ease,
      background-color 0.2s ease;

    .sort-icon {
      display: inline-flex;
      flex-shrink: 0;
      width: 16px;
      margin-left: 4px;
      opacity: 0;
      transition: opacity 0.2s ease;
    }

    &:hover,
    &.entrusted-sub-tabs__chosen {
      z-index: 1;
      color: var(--v-text-950);
      background: var(--v-bg-200);

      .sort-icon {
        opacity: 1;
      }
    }

    &.is-active {
      color: var(--v-text-950);

      .entrusted-sub-tabs__label::after {
        opacity: 1;
      }
    }

    &:active {
      cursor: grabbing;
    }
  }

  &__label {
    position: relative;

    &::after {
      content: '';
      position: absolute;
      left: 0;
      right: 0;
      // caption-1 行高 20px 在 32px 项内居中，再加 8px 落到 48px 行底
      bottom: -14px;
      height: 2px;
      background: var(--v-bg-brand-1);
      opacity: 0;
      pointer-events: none;
    }
  }
}

@media (prefers-reduced-motion: reduce) {
  .entrusted-sub-tabs__item,
  .entrusted-sub-tabs .sort-icon {
    transition: none !important;
  }
}
</style>

<!-- fallback 克隆挂到 body，需非 scoped -->
<style lang="less">
.entrusted-sub-tabs__fallback {
  display: inline-flex !important;
  align-items: center;
  justify-content: center;
  height: 32px;
  padding: 0 8px;
  border: none;
  background: var(--v-bg-200) !important;
  color: var(--v-text-950) !important;
  cursor: grabbing !important;
  opacity: 1 !important;
  z-index: 9999 !important;
  pointer-events: none !important;
  box-shadow: 0 8px 24px rgba(14, 18, 27, 0.2) !important;
  margin: 0 !important;
  white-space: nowrap;
  box-sizing: border-box;

  .sort-icon {
    opacity: 1 !important;
  }

  .entrusted-sub-tabs__label::after {
    display: none;
  }
}

.entrusted-sub-tabs__fallback.entrusted-sub-tabs__ghost {
  opacity: 1 !important;
  background: var(--v-bg-200) !important;
}
</style>
