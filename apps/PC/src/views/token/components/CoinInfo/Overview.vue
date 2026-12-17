<script setup lang="ts">
import type { ContractAddress } from '@valulu/api/track'
import type { AiMarketDataPayload } from '@/types/aiMarketWs'
import { api_postTokenMarketAnalysisHistoryPage } from '@valulu/api/ai'
import { useDocumentVisibility, useElementSize } from '@vueuse/core'
import dayjs from 'dayjs'
import { useAiMarketWebSocket } from '@/hooks/useAiMarketWebSocket'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { $b, $t, isFalsyExceptZero } from '@/utils'
import { mergeAiMarketRowIntoSortedHistory, normalizeTokenMarketAnalysisRecord, parseAnalysisTimeMs } from '@/utils/tokenMarketAnalysisHistory'
import { getTokenMarketSignalPresentation } from '@/utils/tokenMarketSignalPresentation'
import * as InjectionKeys from '../../injectionKeys'
import TokenMarketAnalysisOverviewPopup from './TokenMarketAnalysisOverviewPopup.vue'

const props = defineProps<{
  contractAddress?: ContractAddress
}>()
const MARKET_ANALYSIS_OVERVIEW_KEYWORDS = new Set([1, 1027])
const MARKET_ANALYSIS_HISTORY_PAGE_SIZE = 20

/** 代币详情「行情解析」独立 WS 日志前缀，控制台可过滤此字符串与大盘弹窗区分 */
const TOKEN_DETAIL_MARKET_WS_LOG = '[ai-market-ws][代币详情/行情解析]'

const coinInfo = inject(InjectionKeys.coinInfo)

const appStore = useAppStore()
const userStore = useUserStore()

const loggedIn = computed(() => !!userStore.userInfo?.id)

const marketSignalLoading = ref(false)
const marketAnalysisHistoryRows = shallowRef<AiMarketDataPayload[]>([])

const {
  open: openTokenMarketAnalysisWs,
  close: closeTokenMarketAnalysisWs,
  subscribeTokens: subscribeTokenMarketAnalysisTokens,
  lastData: tokenMarketAnalysisLastData,
  connectionStatus: tokenMarketAnalysisWsConnectionStatus
} = useAiMarketWebSocket()

watch(tokenMarketAnalysisWsConnectionStatus, (status, prev) => {
  console.warn(TOKEN_DETAIL_MARKET_WS_LOG, 'connectionStatus', { from: prev, to: status })
})

function syncTokenMarketAnalysisWsForOverview() {
  const kw = coinInfo?.value?.keyword
  const n = kw == null ? Number.NaN : Number(kw)
  if (kw == null || !MARKET_ANALYSIS_OVERVIEW_KEYWORDS.has(n)) {
    console.warn(TOKEN_DETAIL_MARKET_WS_LOG, 'close ws (not BTC/ETH overview)', { keyword: kw })
    closeTokenMarketAnalysisWs()
    return
  }
  if (!loggedIn.value) {
    console.warn(TOKEN_DETAIL_MARKET_WS_LOG, 'skip ws (login required)', { keyword: kw })
    closeTokenMarketAnalysisWs()
    return
  }
  console.warn(TOKEN_DETAIL_MARKET_WS_LOG, 'subscribe + open', {
    vsTokenIds: [n],
    keyword: kw,
    wsStatus: tokenMarketAnalysisWsConnectionStatus.value
  })
  subscribeTokenMarketAnalysisTokens([n])
  openTokenMarketAnalysisWs()
}

/**
 * 标签页重新可见时恢复实时流：后台期间连接可能僵死，先关闭再 open 并重新订阅当前币。
 */
function ensureTokenMarketAnalysisWsConnected() {
  const kw = coinInfo?.value?.keyword
  const n = kw == null ? Number.NaN : Number(kw)
  if (kw == null || !MARKET_ANALYSIS_OVERVIEW_KEYWORDS.has(n)) {
    closeTokenMarketAnalysisWs()
    return
  }
  if (!loggedIn.value) {
    closeTokenMarketAnalysisWs()
    return
  }
  if (tokenMarketAnalysisWsConnectionStatus.value !== 'CLOSED')
    closeTokenMarketAnalysisWs()
  subscribeTokenMarketAnalysisTokens([n])
  openTokenMarketAnalysisWs()
}

const showMarketAnalysisOverview = computed(() => {
  const kw = coinInfo?.value?.keyword
  if (kw == null)
    return false
  return MARKET_ANALYSIS_OVERVIEW_KEYWORDS.has(Number(kw))
})

const latestMarketSignal = computed(() => marketAnalysisHistoryRows.value[0]?.signal ?? null)

const marketSignalPresentation = computed(() => {
  const sig = latestMarketSignal.value
  if (!sig)
    return null
  return getTokenMarketSignalPresentation(sig, {
    success: appStore.semanticColor.state.success['500'],
    error: appStore.semanticColor.state.error['500'],
    warning: appStore.semanticColor.state.warning['500']
  })
})

async function fetchMarketAnalysisHistory() {
  if (marketSignalLoading.value)
    return

  const kw = coinInfo?.value?.keyword
  const n = kw == null ? Number.NaN : Number(kw)
  if (kw == null || !MARKET_ANALYSIS_OVERVIEW_KEYWORDS.has(n)) {
    marketAnalysisHistoryRows.value = []
    console.warn(TOKEN_DETAIL_MARKET_WS_LOG, 'fetch skipped + close ws', { keyword: kw })
    closeTokenMarketAnalysisWs()
    return
  }
  console.warn(TOKEN_DETAIL_MARKET_WS_LOG, 'history fetch start', { vsTokenId: kw })
  marketSignalLoading.value = true
  try {
    const page = await api_postTokenMarketAnalysisHistoryPage({
      page: 1,
      pageSize: MARKET_ANALYSIS_HISTORY_PAGE_SIZE,
      vsTokenId: kw,
      order: { column: 'analysis_time', asc: false }
    })
    const list = page?.list
    if (!Array.isArray(list) || !list.length) {
      marketAnalysisHistoryRows.value = []
      console.warn(TOKEN_DETAIL_MARKET_WS_LOG, 'history empty list', { vsTokenId: kw })
      return
    }
    const rows: AiMarketDataPayload[] = []
    for (const item of list) {
      const row = normalizeTokenMarketAnalysisRecord(item)
      if (row)
        rows.push(row)
    }
    rows.sort((a, b) => {
      const bm = parseAnalysisTimeMs(b.analysisTime)
      const am = parseAnalysisTimeMs(a.analysisTime)
      const sortB = Number.isFinite(bm) ? bm : Number.NEGATIVE_INFINITY
      const sortA = Number.isFinite(am) ? am : Number.NEGATIVE_INFINITY
      return sortB - sortA
    })
    marketAnalysisHistoryRows.value = rows
    console.warn(TOKEN_DETAIL_MARKET_WS_LOG, 'history loaded', {
      vsTokenId: kw,
      rowCount: rows.length,
      latestAnalysisTime: rows[0]?.analysisTime,
      latestSignal: rows[0]?.signal
    })
  } catch (err) {
    marketAnalysisHistoryRows.value = []
    console.error(TOKEN_DETAIL_MARKET_WS_LOG, 'history fetch error', err)
  } finally {
    marketSignalLoading.value = false
    syncTokenMarketAnalysisWsForOverview()
  }
}

async function refreshMarketAnalysisOnTabVisible() {
  if (marketSignalLoading.value)
    return
  if (!showMarketAnalysisOverview.value || !loggedIn.value)
    return
  ensureTokenMarketAnalysisWsConnected()
  await fetchMarketAnalysisHistory()
}

watch(
  () => coinInfo?.value?.keyword,
  () => {
    void fetchMarketAnalysisHistory()
  },
  { immediate: true }
)

const documentVisibility = useDocumentVisibility()

watch(documentVisibility, (state, prev) => {
  if (state !== 'visible' || prev === 'visible')
    return
  void refreshMarketAnalysisOnTabVisible()
})

watch(loggedIn, ok => {
  if (!ok) {
    closeTokenMarketAnalysisWs()
    return
  }
  syncTokenMarketAnalysisWsForOverview()
})

watch(tokenMarketAnalysisLastData, row => {
  if (!row) {
    console.warn(TOKEN_DETAIL_MARKET_WS_LOG, 'lastData is null')
    return
  }
  const cur = coinInfo?.value?.keyword
  if (cur == null || Number(cur) !== row.vsTokenId) {
    console.warn(TOKEN_DETAIL_MARKET_WS_LOG, 'push ignored: vsTokenId ≠ 当前页 keyword', {
      rowVsTokenId: row.vsTokenId,
      pageKeyword: cur,
      symbol: row.symbol,
      analysisTime: row.analysisTime
    })
    return
  }
  if (!MARKET_ANALYSIS_OVERVIEW_KEYWORDS.has(Number(cur))) {
    console.warn(TOKEN_DETAIL_MARKET_WS_LOG, 'push ignored: keyword not in overview set', { pageKeyword: cur })
    return
  }
  const prevLen = marketAnalysisHistoryRows.value.length
  marketAnalysisHistoryRows.value = mergeAiMarketRowIntoSortedHistory(
    [...marketAnalysisHistoryRows.value],
    row,
    MARKET_ANALYSIS_HISTORY_PAGE_SIZE
  )
  const next = marketAnalysisHistoryRows.value
  console.warn(TOKEN_DETAIL_MARKET_WS_LOG, 'push merged into overview rows', {
    vsTokenId: row.vsTokenId,
    symbol: row.symbol,
    signal: row.signal,
    analysisTime: row.analysisTime,
    prevRowCount: prevLen,
    nextRowCount: next.length,
    headAnalysisTime: next[0]?.analysisTime,
    headSignal: next[0]?.signal
  })
})

onBeforeUnmount(() => {
  console.warn(TOKEN_DETAIL_MARKET_WS_LOG, 'onBeforeUnmount → close ws')
  closeTokenMarketAnalysisWs()
})

const formattedIssueDate = computed(() => {
  if (!props.contractAddress?.issueDate) return '--'
  return dayjs(new Date(props.contractAddress.issueDate)).format('YYYY/MM/DD HH:mm:ss')
})

const circulationRate = computed(() => {
  if (!coinInfo?.value) return '--'

  const { circulationSupply, totalSupply, maxSupply } = coinInfo?.value
  if (!circulationSupply) return '--'

  const denominator = maxSupply || totalSupply
  if (!denominator) return '--'

  return `${$b(circulationSupply).div(denominator).times(100).toFixed(2)} %`
})

interface overviewItem {
  title: string
  key: string
  render: () => any
}

const overviewItems = computed<overviewItem[]>(() => {
  return [
    {
      title: $t('token.holdingCost'),
      key: 'cost',
      render: () => `${formatPrice(coinInfo?.value?.cost, '$')}`
    },
    {
      title: $t('token.ath'),
      key: 'highPrice',
      render: () => `${formatPrice(coinInfo?.value?.highPrice, '$')}`
    },
    {
      title: $t('token.atl'),
      key: 'lowPrice',
      render: () => `${formatPrice(coinInfo?.value?.lowPrice, '$')}`
    },
    {
      title: $t('token.marketCap'),
      key: 'marketCap',
      render: () => `${formatNumber(coinInfo?.value?.marketCap, '$')}`
    },
    {
      title: $t('token.totalSupply'),
      key: 'totalSupply',
      render: () => formatNumber(coinInfo?.value?.totalSupply)
    },
    {
      title: $t('token.circulatingSupply'),
      key: 'circulationSupply',
      render: () => formatNumber(coinInfo?.value?.circulationSupply)
    },
    {
      title: $t('token.circulationRate'),
      key: 'circulationRate',
      render: () => circulationRate.value
    },
    {
      title: $t('token.marketCapRatio'),
      key: 'marketCapDominance',
      render: () => formatString(coinInfo?.value?.isCmc ? coinInfo?.value?.marketCapDominance : undefined)
    },
    {
      title: $t('token.volume', ['24H']),
      key: 'volume24h',
      render: () => formatString(coinInfo?.value?.isCmc ? coinInfo?.value?.volume24h : undefined)
    },
    {
      title: $t('token.volChange', ['24H']),
      key: 'volumeChange24h',
      render: () => formatString(coinInfo?.value?.isCmc ? coinInfo?.value?.volumeChange24h : undefined)
    },
    {
      title: $t('token.holders'),
      key: 'holderCount',
      render: () => formatString(props.contractAddress?.holderCount)
    },
    {
      title: $t('token.issueDate'),
      key: 'issueDate',
      render: () => formattedIssueDate.value
    },
    ...(showMarketAnalysisOverview.value
      ? [{
          title: $t('marketAnalysisDialog.headerTitle'),
          key: 'market',
          render: () => '--'
        }]
      : [])
  ]
})

// 兼容旧逻辑，保留 -- 显示
const renderOverviewItems = computed(() => {
  return overviewItems.value.filter(item => {
    if (item.key === 'market')
      return showMarketAnalysisOverview.value
    return item.render() !== '--'
  })
})

function formatString(value: any) {
  if (isFalsyExceptZero(value)) return '--'
  return String(value)
}

function formatPrice(number?: string | number, unit: string = '') {
  if (isFalsyExceptZero(number)) return '--'
  return `${unit} ${$b(number!).toPrice()}`
}

function formatNumber(number?: string | number, unit: string = '') {
  if (isFalsyExceptZero(number)) return '--'
  return `${unit} ${$b(number!).toFormatKMB()}`
}

const scrollRef = ref<HTMLDivElement>()

const showScrollBtn = ref<'left' | 'right' | undefined>()

const { width: scrollWidth } = useElementSize(scrollRef)

function updateScrollBtn() {
  const el = scrollRef.value
  if (!el) {
    showScrollBtn.value = undefined
    return
  }

  const canScroll = el.scrollWidth > el.clientWidth + 1
  if (!canScroll) {
    showScrollBtn.value = undefined
    return
  }

  showScrollBtn.value = el.scrollLeft > 1 ? 'left' : 'right'
}

watch([scrollWidth, renderOverviewItems], () => {
  nextTick(updateScrollBtn)
})

const marketPopupOverlayInnerStyle = {
  padding: '0',
  background: 'transparent',
  boxShadow: 'none',
  border: 'none'
}

const marketPopupPopperOptions = {
  modifiers: [
    { name: 'offset', options: { offset: [0, 8] } }
  ]
}

function scroll(dir: 'left' | 'right') {
  const el = scrollRef.value
  if (!el) return
  if (dir === 'left') {
    showScrollBtn.value = 'right'
  } else {
    showScrollBtn.value = 'left'
  }

  el.scrollBy({
    left: dir === 'left' ? -el.clientWidth : el.clientWidth,
    behavior: 'smooth'
  })
}
</script>

<template>
  <div class="overview">
    <v-svg-icon v-if="showScrollBtn === 'left'" icon="L" size="14" :color="appStore.semanticColor.icon['300']" class="cursor-pointer" @click="scroll('left')" />
    <div ref="scrollRef" class="overview-scroll">
      <div class="flex items-center gap-24px min-w-max">
        <template v-for="item in renderOverviewItems" :key="item.key">
          <div v-if="item.key === 'market'" class="flex-[0_0_auto] text-caption-2">
            <t-popup
              trigger="hover"
              placement="bottom"
              :show-arrow="false"
              :overlay-inner-style="marketPopupOverlayInnerStyle"
              :popper-options="marketPopupPopperOptions"
            >
              <div class="market-analysis-overview-trigger cursor-default">
                <div class="color-text-500">
                  {{ item.title }}
                </div>
                <div class="mt-8px">
                  <span v-if="marketSignalLoading" class="color-text-500">--</span>
                  <span
                    v-else-if="marketSignalPresentation"
                    class="text-caption-2b"
                    :class="marketSignalPresentation.textClass"
                  >{{ marketSignalPresentation.text }}</span>
                  <span v-else class="color-text-500">--</span>
                </div>
              </div>
              <template #content>
                <div class="market-analysis-overview-floating-panel">
                  <TokenMarketAnalysisOverviewPopup :rows="marketAnalysisHistoryRows" />
                </div>
              </template>
            </t-popup>
          </div>
          <div v-else class="flex-[0_0_auto] text-caption-2">
            <div class="color-text-500">
              {{ item.title }}
            </div>
            <div class="mt-8px color-text-950">
              <component :is="item.render" />
            </div>
          </div>
        </template>
      </div>
    </div>
    <v-svg-icon
      v-if="showScrollBtn === 'right'"
      icon="R"
      size="14"
      :color="appStore.semanticColor.icon['300']"
      class="cursor-pointer"
      @click="scroll('right')"
    />
  </div>
</template>

<style scoped lang="scss">
.market-analysis-overview-floating-panel {
  width: 468px;
  max-width: min(468px, 90vw);
  box-sizing: border-box;
  padding: 16px;
  background: var(--v-bg-000);
  border: 1px solid var(--v-border-200);
  box-shadow:
    0 6px 15px rgb(0 0 0 / 5%),
    0 16px 12px rgb(0 0 0 / 4%),
    0 8px 5px rgb(0 0 0 / 8%);
}

.overview {
  flex: 0 1 auto;
  display: flex;
  align-items: center;
  min-width: 0;
  gap: 8px;

  &-scroll {
    width: max-content;
    max-width: 100%;
    overflow-x: auto;
    overflow-y: hidden;
    display: flex;
    align-items: center;
    scroll-behavior: smooth;
    scrollbar-width: none;
    &::-webkit-scrollbar {
      display: none;
    }
  }
}
</style>
