<script setup lang="ts">
import { api_favor } from '@valulu/api/analysis'
import { api_getExchangeCoinInfo } from '@valulu/api/track'
import { api_getTradeFuturesSymbols, api_getTradeMarketSymbols } from '@valulu/api/trade'
import { UserRole } from '@valulu/enums'
import { useRequest } from 'alova/client'
import CoinImage from '@/components/CoinImage'
import { getRefreshPaging, useRefresh } from '@/components/Refresh'
import SvgIcon from '@/components/SvgIcon'
import TradePopup from '@/components/TradePopup'
import { useElementReachTop } from '@/hooks/useElementReachTop'
import { usePointStayRouteRegister } from '@/hooks/usePointStayRouteRegister'
import Navbar from '@/layouts/components/Navbar.vue'
import { useAnalyticsPageTrackingStore } from '@/stores/analyticsPageTracking'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { $t } from '@/utils'
import { getNodeBoundingClientRect } from '@/utils/mobile'
import AITracking from './components/AITracking.vue'
import CoinInfo from './components/CoinInfo.vue'
import CostChart from './components/CostChart.vue'
import Fund from './components/Fund/index.vue'
import OnChainHoldings from './components/OnChainHoldings/index.vue'
import Overview from './components/Overview/index.vue'
import PriceChat from './components/PriceChat/index.vue'
import QuicklySettingPopup from './components/QuicklySettingPopup.vue'
import { SettingIcon } from './components/SettingPopup'
import TokenLiquid from './components/TokenLiquid.vue'
import TradeAction from './components/TradeAction.vue'
import TvChart from './components/TvChart/index.vue'

definePage({
  layout: false
})

usePointStayRouteRegister('tokenDetail')

const { uniPlatform } = uni.getSystemInfoSync()

const route = useRoute()
const router = useRouter()
const currentVsTokenId = ref(String(route.query?.keyword ?? ''))

enum Tab {
  SPOT_CAPITAL = 'spotCapital',
  CONTRACT_CAPITAL = 'contractCapital',
  OVERVIEW = 'overview',
  MAIN_COST = 'mainCost',
  ON_CHAIN_HOLDINGS = 'onChainHoldings',
  TOKEN_LIQUID = 'tokenLiquid',
  AI_TRACKING = 'aiTracking'
}

const { data: coinInfo, send } = useRequest(
  () => {
    const data = currentVsTokenId.value
      ? { keyword: currentVsTokenId.value }
      : { symbol: route.query?.symbol }
    return api_getExchangeCoinInfo(data)
  },
  { force: true }
)

const appStore = useAppStore()
const userStore = useUserStore()
const quicklySettingPopupRef = useTemplateRef('quicklySettingPopup')

watch(
  () => route.query?.keyword,
  keyword => {
    const vsTokenId = String(keyword ?? '')
    if (!vsTokenId || vsTokenId === currentVsTokenId.value) return
    currentVsTokenId.value = vsTokenId
    void send()
  }
)

function handleFavor() {
  const favor = !coinInfo.value?.favor
  api_favor({
    favor,
    keyword: coinInfo.value?.keyword,
    symbol: coinInfo.value?.symbol
  }).then(() => {
    if (coinInfo.value) coinInfo.value.favor = favor
  })
}

function handleSetting() {
  if (coinInfo.value) quicklySettingPopupRef.value?.open(coinInfo.value)
}

function handleSearch() {
  router.push({ path: '/pages/search/index' })
}

type TradePairStatus = 'loading' | 'available' | 'unavailable'

const tradePairStatus = ref<TradePairStatus>('loading')
const tradePopupRef = useTemplateRef<InstanceType<typeof TradePopup>>('tradePopupRef')
const tradePopupOptions = ref<Parameters<InstanceType<typeof TradePopup>['open']>[0]>()
let tradePairRequest: Promise<void> = Promise.resolve()
let tradePairRequestId = 0

function loadTradePairs(vsTokenId?: number | string) {
  const requestId = ++tradePairRequestId
  if (vsTokenId === undefined || vsTokenId === null || vsTokenId === '') {
    tradePairStatus.value = 'unavailable'
    tradePopupOptions.value = undefined
    tradePairRequest = Promise.resolve()
    return tradePairRequest
  }

  tradePairStatus.value = 'loading'
  const request = Promise.allSettled([
    api_getTradeMarketSymbols({ vsTokenId }),
    api_getTradeFuturesSymbols({ productType: 'USDT-FUTURES', vsTokenId })
  ]).then(([spotResult, futuresResult]) => {
    if (requestId !== tradePairRequestId) return

    const spotSymbols = spotResult.status === 'fulfilled' && Array.isArray(spotResult.value)
      ? spotResult.value
      : []
    const futuresSymbols = futuresResult.status === 'fulfilled' && Array.isArray(futuresResult.value)
      ? futuresResult.value
      : []
    const target = spotSymbols[0]
      ? { mode: 'spot' as const, vsTokenId: spotSymbols[0].baseVsTokenId ?? vsTokenId }
      : futuresSymbols[0]
        ? { mode: 'futures' as const, vsTokenId: futuresSymbols[0].baseVsTokenId ?? vsTokenId }
        : null

    tradePopupOptions.value = target ?? undefined
    tradePairStatus.value = target ? 'available' : 'unavailable'
  })

  tradePairRequest = request
  return request
}

watch(() => coinInfo.value?.keyword, keyword => {
  void loadTradePairs(keyword)
}, { immediate: true })

const ConstantTabs = [
  {
    type: Tab.SPOT_CAPITAL,
    name: $t('token.spotCapital'),
    show: () => !coinInfo.value?.isCmc
  },
  {
    type: Tab.CONTRACT_CAPITAL,
    name: $t('token.contractCapital'),
    show: () => !coinInfo.value?.isCmc
  },
  {
    type: Tab.OVERVIEW,
    name: $t('token.overview')
  },
  {
    type: Tab.MAIN_COST,
    name: $t('token.averageCost'),
    show: () => coinInfo.value?.costChart
  },
  {
    type: Tab.ON_CHAIN_HOLDINGS,
    name: $t('token.onChainHoldings'),
    show: () => !!coinInfo.value?.contractAddresses && coinInfo.value.contractAddresses.length
  },
  {
    type: Tab.TOKEN_LIQUID,
    name: $t('token.tokenFlow'),
    show: () => !!coinInfo.value?.contractAddresses && coinInfo.value.contractAddresses.length
  },
  {
    type: Tab.AI_TRACKING,
    name: $t('token.AITracking'),
    show: () => !coinInfo.value?.isCmc
  }
]

const tabs = computed(() => {
  return ConstantTabs.filter(item => !item.show || item.show())
})

/** tabs 列表变化时强制重建 wd-tabs，避免内部选中态与 activeTab 不同步 */
const tabsRenderKey = computed(() => tabs.value.map(item => item.type).join('|'))

const activeTab = ref(tabs.value[0]?.type ?? Tab.OVERVIEW)

watch(tabs, list => {
  if (!list.length) return
  if (!list.some(item => item.type === activeTab.value)) {
    activeTab.value = list[0].type
  }
}, { immediate: true })

useRefresh(send)

const headerHeight = ref<number>(0)
const contentHeight = ref<number>(0)
const tabsHeight = ref<number>(0)

const {
  isReachTop: isMoreContentAtTop,
  checkReachTop: checkMoreContentReachTop
} = useElementReachTop({
  selector: '.more',
  topOffsetPx: headerHeight
})

function onNavbarLoad(node: UniNamespace.NodeInfo) {
  headerHeight.value = node.height || 0
}

watch(activeTab, async () => {
  const tabs = await getNodeBoundingClientRect('.tabs')
  if (tabs?.top && tabs.top < headerHeight.value + 5) {
    getRefreshPaging()?.scrollToY(contentHeight.value)
  }
})

onMounted(async () => {
  const content = await getNodeBoundingClientRect('.content')
  contentHeight.value = content?.height || 0

  const tabs = await getNodeBoundingClientRect('.tabs')
  tabsHeight.value = tabs?.height || 0
})

const analyticsPageTrackingStore = useAnalyticsPageTrackingStore()
onShow(() => {
  analyticsPageTrackingStore.routerTracker.track({
    urlPath: '/Token',
    title: 'Token'
  })
})
const priceInfo = ref<{ price: string, color: string }>({
  price: '--',
  color: ''
})
const tradeActionHeight = ref(0)
const tokenContentKey = computed(() => coinInfo.value?.keyword || currentVsTokenId.value || route.query?.symbol || '')

function onTradeActionLoad(node: UniNamespace.NodeInfo) {
  tradeActionHeight.value = node.height || 0
}

async function handleTradeOpen() {
  const request = tradePairRequest
  await request
  if (request !== tradePairRequest) await tradePairRequest

  tradePopupRef.value?.open(tradePopupOptions.value)
}

async function handleTradeNavigateToToken(vsTokenId: number) {
  const nextVsTokenId = String(vsTokenId)
  const displayedVsTokenId = currentVsTokenId.value || String(coinInfo.value?.keyword ?? '')
  if (nextVsTokenId === displayedVsTokenId) {
    tradePopupRef.value?.close()
    return
  }

  tradePopupRef.value?.close()
  currentVsTokenId.value = nextVsTokenId
  priceInfo.value = { price: '--', color: '' }
  await send()
}

function updatePrice(priceData: { price: string, color: string }) {
  priceInfo.value = priceData
}
</script>

<template>
  <v-refresh>
    <view class="bg-border-50 token" :style="{ paddingTop: `${headerHeight}px` }">
      <Navbar class="header z-40" height="112" style="border-bottom: 2rpx solid var(--v-border-200)" @load="onNavbarLoad">
        <template #title>
          <view class="flex items-center gap-16rpx">
            <CoinImage :src="coinInfo?.icon" :cache="false" size="64" />
            <view class="text-body-2b color-text-950">
              {{ coinInfo?.symbol }}
            </view>
          </view>
        </template>
        <template #options>
          <view class="flex items-center gap-32rpx">
            <template v-if="coinInfo">
              <view class="font-size-0" @click="handleFavor">
                <v-svg-icon v-if="coinInfo.favor" icon="StarSFill" :color="appStore.semanticColor.icon['brand-1']" size="48rpx" />
                <v-svg-icon v-else icon="StarSLine" :color="appStore.semanticColor.icon['500']" size="48rpx" />
              </view>
              <SvgIcon
                v-if="userStore.userRole === UserRole.VIP_PRO"
                icon="Setting"
                size="48"
                :color="appStore.semanticColor.icon['950']"
                @click="handleSetting"
              />
              <SettingIcon
                v-else-if="userStore.userRole === UserRole.VIP"
                :vs-token-id="coinInfo.keyword.toString()!"
                :symbol="coinInfo.symbol"
                :icon="coinInfo.icon"
              />
            </template>
            <v-svg-icon icon="MagnifyingGlass" size="48rpx" :color="appStore.semanticColor.icon['950']" @click="handleSearch" />
          </view>
        </template>
      </Navbar>
      <QuicklySettingPopup ref="quicklySettingPopup" />

      <view :key="tokenContentKey">
        <view class="p-b-8rpx content">
          <CoinInfo :coin-info="coinInfo" :price-info="priceInfo" />
          <TvChart v-if="uniPlatform === 'app'" :keyword="tokenContentKey" @update="updatePrice" />
          <PriceChat v-else :coin-info="coinInfo" class="m-t-8rpx" />
        </view>

        <view class="more">
          <view id="tabs" class="tabs z-2" :style="{ top: `${headerHeight}px`, backgroundColor: 'var(--v-bg-000)' }">
            <wd-tabs
              v-if="coinInfo"
              :key="tabsRenderKey"
              v-model="activeTab"
              slidable="always"
            >
              <wd-tab v-for="item in tabs" :key="item.type" :name="item.type" :title="item.name" />
            </wd-tabs>
          </view>

          <scroll-view class="more_content" :scroll-y="isMoreContentAtTop" @scroll="() => checkMoreContentReachTop()">
            <view v-if="activeTab === Tab.SPOT_CAPITAL || activeTab === Tab.CONTRACT_CAPITAL">
              <Fund v-if="activeTab === Tab.SPOT_CAPITAL" :coin-info="coinInfo" type="spot" />
              <Fund v-if="activeTab === Tab.CONTRACT_CAPITAL" :coin-info="coinInfo" type="contract" />
            </view>

            <Overview v-if="activeTab === Tab.OVERVIEW" :coin-info="coinInfo" />
            <CostChart v-if="activeTab === Tab.MAIN_COST" :coin-info="coinInfo" />
            <OnChainHoldings v-if="activeTab === Tab.ON_CHAIN_HOLDINGS" :coin-info="coinInfo" />
            <TokenLiquid v-if="activeTab === Tab.TOKEN_LIQUID" :coin-info="coinInfo" />
            <AITracking v-if="activeTab === Tab.AI_TRACKING" :coin-info="coinInfo" />
            <view :style="{ height: `${tradeActionHeight}px` }" />
          </scroll-view>
        </view>

        <TradeAction
          :has-trade-pair="tradePairStatus !== 'unavailable'"
          @load="onTradeActionLoad"
          @open="handleTradeOpen"
        />
      </view>
    </view>

    <v-root-portal>
      <TradePopup ref="tradePopupRef" :on-navigate-to-token="handleTradeNavigateToToken" />
    </v-root-portal>
  </v-refresh>
</template>

<style scoped lang="scss">
.token {
  --token-fixed-height: v-bind('`${headerHeight}px`');

  :deep(.navbar) {
    .title {
      flex: 1;
      margin-left: calc(48rpx + 16rpx);
    }
  }

  .more {
    max-height: calc(100vh - var(--token-fixed-height));

    &_content {
      height: calc(100vh - var(--token-fixed-height) - 64rpx); // tabs 高度 64rpx
      background: var(--v-bg-000);
    }
  }
}
</style>
