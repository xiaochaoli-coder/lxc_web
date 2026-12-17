<script setup lang="ts">
import type { TradeApiFuturesHolding, TradeApiSpotHolding } from '@valulu/api/tradeApi'
import type { AssetOverviewData, AssetTrendPoint, AssetUnit, HoldingsTab, OverviewAccount, TrendRange } from './types'
import { api_getTradeApiAssetTrend, api_getTradeApiList, api_getTradeApiOverview } from '@valulu/api/tradeApi'
import TradePopup from '@/components/TradePopup'
import { useElementReachTop } from '@/hooks/useElementReachTop'
import { useAppStore } from '@/stores/app'
import { getNodeBoundingClientRect } from '@/utils/mobile'
import AccountSelector from './AccountSelector.vue'
import AssetSummary from './AssetSummary.vue'
import AssetTrendChart from './AssetTrendChart.vue'
import FuturesHoldingTab from './FuturesHoldingTab.vue'
import OperationRecordsTab from './OperationRecordsTab.vue'
import SpotHoldingTab from './SpotHoldingTab.vue'

const activeAccountId = ref('')
const accounts = ref<OverviewAccount[]>([])
const overview = ref<AssetOverviewData | null>(null)
const trendData = ref<AssetTrendPoint[]>([])
const assetUnit = ref<AssetUnit>('USDT')
const trendRange = ref<TrendRange>(7)
const activeHoldingTab = ref<HoldingsTab>('spot')
const renderedHoldingTabs = reactive(new Set<HoldingsTab>())
const accountsLoading = ref(false)
const overviewLoading = ref(false)
const trendLoading = ref(false)
const tradePopupRef = useTemplateRef<InstanceType<typeof TradePopup>>('tradePopupRef')
const moreContentTopOffsetPx = ref(0)
const router = useRouter()

const hasAccounts = computed(() => accounts.value.length > 0)
const holdingTabs = computed(() => [
  { name: 'spot' as const, title: $t('user.tradeApiSpotHoldingCurrencies'), component: SpotHoldingTab },
  { name: 'futures' as const, title: $t('user.tradeApiFuturesHoldingCurrencies'), component: FuturesHoldingTab },
  { name: 'operation' as const, title: $t('user.tradeApiOperationRecords'), component: OperationRecordsTab }
])

watchEffect(() => {
  renderedHoldingTabs.add(activeHoldingTab.value)
})

const {
  isReachTop: isMoreContentAtTop,
  checkReachTop: checkMoreContentReachTop
} = useElementReachTop({
  selector: '.more',
  topOffsetPx: moreContentTopOffsetPx
})

async function measureMoreContentTopOffset() {
  const [navbar, tabsNav] = await Promise.all([
    getNodeBoundingClientRect('.navbar'),
    getNodeBoundingClientRect('.trade-api-tabs .wd-tabs__nav')
  ])

  moreContentTopOffsetPx.value = (navbar?.height ?? 0) + (tabsNav?.height ?? 0)
  checkMoreContentReachTop()
}

function handleWindowResize() {
  void measureMoreContentTopOffset()
}

async function loadOverview() {
  if (!activeAccountId.value) {
    overview.value = null
    return
  }

  overviewLoading.value = true
  try {
    overview.value = await api_getTradeApiOverview({ credentialId: activeAccountId.value })
  } catch {
    overview.value = null
  } finally {
    overviewLoading.value = false
  }
}

async function loadTrend() {
  if (!activeAccountId.value) {
    trendData.value = []
    return
  }

  trendLoading.value = true
  try {
    trendData.value = await api_getTradeApiAssetTrend({
      credentialId: activeAccountId.value,
      days: trendRange.value
    })
  } catch {
    trendData.value = []
  } finally {
    trendLoading.value = false
  }
}

async function loadAccounts() {
  accountsLoading.value = true
  try {
    const response = await api_getTradeApiList()
    accounts.value = (response.list ?? []).filter(account => Number(account.status) === 1)
    const currentAccountExists = accounts.value.some(account => account.id === activeAccountId.value)
    if (!currentAccountExists) {
      activeAccountId.value = accounts.value.find(account => Number(account.isDefault) === 1)?.id || accounts.value[0]?.id || ''
    }
  } catch {
    accounts.value = []
    activeAccountId.value = ''
  } finally {
    accountsLoading.value = false
  }
}

function handleSpotTrade(holding: TradeApiSpotHolding) {
  tradePopupRef.value?.open({
    mode: 'spot',
    symbol: `${holding.coin}USDT`
  })
}

function handleFuturesTrade(holding: TradeApiFuturesHolding) {
  tradePopupRef.value?.open({
    mode: 'futures',
    symbol: holding.symbol
  })
}

function handleBindApi() {
  router.push({ path: '/pages/tradeAPI/bind' })
}

watch(activeAccountId, () => {
  void loadOverview()
  void loadTrend()
})

watch(trendRange, () => {
  void loadTrend()
})

onMounted(() => {
  void loadAccounts()
  void nextTick(measureMoreContentTopOffset)
  uni.onWindowResize(handleWindowResize)
})

onUnmounted(() => {
  uni.offWindowResize(handleWindowResize)
})

onShow(() => {
  void loadAccounts()
})

const appStore = useAppStore()
</script>

<template>
  <view class="trade-api-overview">
    <view class="px-32rpx">
      <wd-button
        v-if="!accountsLoading && !hasAccounts"
        class="trade-api-overview__bind-button mt-32rpx"
        block
        type="primary"
        @click="handleBindApi"
      >
        {{ $t('user.tradeApiEmptyBindApiKey') }}
      </wd-button>
      <AccountSelector v-else v-model="activeAccountId" class="mt-32rpx" :accounts="accounts" />
      <AssetSummary v-model:asset-unit="assetUnit" class="mt-32rpx" :overview="overview" :loading="overviewLoading" />
      <wd-divider :color="appStore.semanticColor.border['200']" />
      <AssetTrendChart v-model:range="trendRange" :data="trendData" :loading="trendLoading" />
      <wd-divider :color="appStore.semanticColor.border['200']" />
    </view>
    <view class="more">
      <wd-tabs
        v-model="activeHoldingTab"
        custom-class="tabs"
        animated
        slidable="always"
      >
        <wd-tab v-for="tab in holdingTabs" :key="tab.name" :name="tab.name" :title="tab.title">
          <scroll-view
            class="more_content"
            :scroll-y="isMoreContentAtTop"
            @scroll="() => checkMoreContentReachTop()"
          >
            <SpotHoldingTab
              v-if="tab.name === 'spot' && renderedHoldingTabs.has(tab.name)"
              :credential-id="activeAccountId"
              @trade="handleSpotTrade"
            />
            <FuturesHoldingTab
              v-else-if="tab.name === 'futures' && renderedHoldingTabs.has(tab.name)"
              :credential-id="activeAccountId"
              @trade="handleFuturesTrade"
            />
            <OperationRecordsTab
              v-else-if="tab.name === 'operation' && renderedHoldingTabs.has(tab.name)"
              :credential-id="activeAccountId"
            />
          </scroll-view>
        </wd-tab>
      </wd-tabs>
    </view>
    <TradePopup ref="tradePopupRef" />
  </view>
</template>

<style scoped lang="less">
.trade-api-overview {
  min-height: 100%;

  &__bind-button {
    height: 72rpx;
  }

  .more {
    --tabs-height: 64rpx;
    --more-height: calc(100vh - var(--navbar-height) - var(--tabs-height));
    //height: var(--more-height);

    &_content {
      max-height: calc(var(--more-height) - var(--tabs-height));
      padding: 0 32rpx;
    }
  }

  .tabs {
    width: 100%;

    :deep(.wd-tabs__nav) {
      border-bottom: none;
    }
  }
}
</style>
