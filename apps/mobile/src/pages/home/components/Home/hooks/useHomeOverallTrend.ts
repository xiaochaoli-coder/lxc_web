import type { TokenMarketAnalysisHistoryPageBody, TokenMarketH24Summary } from '@valulu/api/ai'
import type { H24ConclusionPresentation } from '../../AIGEMs/tokenMarketH24Summary'
import type { AiMarketDataPayload } from '@/types/aiMarketWs'
import { api_getNewFearGreed } from '@valulu/api/account'
import { api_postTokenMarketAnalysisHistoryPage } from '@valulu/api/ai'
import dayjs from 'dayjs'
import { normalizeTokenMarketAnalysisRecord, parseAnalysisTimeMs } from '@/utils/tokenMarketAnalysisHistory'
import {
  extractH24BySymbolFromPageLists,
  getH24ConclusionPresentation
  
} from '../../AIGEMs/tokenMarketH24Summary'

const HISTORY_PAGE_SIZE = 12
const VS_TOKEN_IDS = {
  BTC: 1,
  ETH: 1027
} as const

export interface TrendSymbolView {
  symbol: 'BTC' | 'ETH'
  icon?: string
  price: string
  conclusionText: string
  conclusionClass: H24ConclusionPresentation['pillClass']
  changePercent: string
  changePositive: boolean | null
}

function findLatestRow(list: unknown[] | undefined): AiMarketDataPayload | undefined {
  if (!Array.isArray(list) || !list.length)
    return undefined

  let latest: AiMarketDataPayload | undefined
  let latestMs = Number.NEGATIVE_INFINITY

  for (const item of list) {
    const row = normalizeTokenMarketAnalysisRecord(item)
    if (!row)
      continue
    const ms = parseAnalysisTimeMs(row.analysisTime)
    if (!Number.isFinite(ms) || ms <= latestMs)
      continue
    latestMs = ms
    latest = row
  }

  return latest
}

function buildSymbolView(
  symbol: 'BTC' | 'ETH',
  h24Summary: TokenMarketH24Summary | undefined,
  latestRow: AiMarketDataPayload | undefined
): TrendSymbolView {
  const presentation = h24Summary
    ? getH24ConclusionPresentation(h24Summary.conclusion)
    : {
        text: '--',
        pillClass: 'oscillate' as const
      }

  const klineDiff = latestRow ? $b(latestRow.klineDiff) : null
  let changePercent = '--'
  let changePositive: boolean | null = null

  if (klineDiff && klineDiff.isFinite()) {
    changePositive = klineDiff.gte(0)
    const prefix = changePositive ? '+' : ''
    changePercent = `${prefix}${klineDiff.toFixed(2)}%`
  }

  return {
    symbol,
    icon: latestRow?.icon,
    price: latestRow ? `$${$b(latestRow.price).toPrice()}` : '--',
    conclusionText: h24Summary ? presentation.text : '--',
    conclusionClass: presentation.pillClass,
    changePercent,
    changePositive
  }
}

export function useHomeOverallTrend() {
  const fearGreedValue = ref(0)
  const fearGreedLoading = ref(false)
  const marketLoading = ref(false)
  const btcView = ref<TrendSymbolView | null>(null)
  const ethView = ref<TrendSymbolView | null>(null)
  const updatedAtMs = ref<number | null>(null)

  const updatedAtLabel = computed(() => {
    if (!updatedAtMs.value)
      return '--:--'
    return dayjs(updatedAtMs.value).format('HH:mm')
  })

  const reloading = computed(() => fearGreedLoading.value || marketLoading.value)

  async function reloadFearGreed() {
    fearGreedLoading.value = true
    try {
      const res = await api_getNewFearGreed()
      const now = res?.now ?? 0
      fearGreedValue.value = Math.min(Math.max(now, 0), 100)
    } catch {
      /* Alova 已对业务/网络错误统一提示 */
    } finally {
      fearGreedLoading.value = false
    }
  }

  async function reloadMarket() {
    marketLoading.value = true
    try {
      const order = { column: 'analysis_time', asc: false } satisfies TokenMarketAnalysisHistoryPageBody['order']
      const pages = await Promise.all(
        (['BTC', 'ETH'] as const).map(symbol =>
          api_postTokenMarketAnalysisHistoryPage({
            page: 1,
            pageSize: HISTORY_PAGE_SIZE,
            vsTokenId: VS_TOKEN_IDS[symbol],
            order
          })
        )
      )

      const h24BySymbol = extractH24BySymbolFromPageLists(pages, ['BTC', 'ETH'])
      const latestBtc = findLatestRow(pages[0]?.list)
      const latestEth = findLatestRow(pages[1]?.list)

      btcView.value = buildSymbolView('BTC', h24BySymbol.BTC, latestBtc)
      ethView.value = buildSymbolView('ETH', h24BySymbol.ETH, latestEth)

      const times = [latestBtc, latestEth]
        .map(row => (row ? parseAnalysisTimeMs(row.analysisTime) : Number.NaN))
        .filter(ms => Number.isFinite(ms))
      updatedAtMs.value = times.length ? Math.max(...times) : null
    } catch {
      /* Alova 已对业务/网络错误统一提示 */
    } finally {
      marketLoading.value = false
    }
  }

  async function reload() {
    await Promise.all([reloadFearGreed(), reloadMarket()])
  }

  return {
    fearGreedValue,
    fearGreedLoading,
    marketLoading,
    reloading,
    btcView,
    ethView,
    updatedAtLabel,
    reload
  }
}
