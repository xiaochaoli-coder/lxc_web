import type { TokenMarketH24Conclusion, TokenMarketH24Summary } from '@valulu/api/ai'
import type { MarketAnalysisStreamSignal } from './marketAnalysisStreamSignal'
import type { AiMarketDataPayload } from '@/types/aiMarketWs'
import { $t } from '@/utils'
import { parseAnalysisTimeMs } from '@/utils/tokenMarketAnalysisHistory'
import { normalizeMarketAnalysisStreamSignalFromApi } from './marketAnalysisStreamSignal'
import {
  buildTokenMarketH24SummaryFromStreamCounts,
  parseTokenMarketH24SummaryFromApi,
  readH24RatioByStreamSignal
} from './tokenMarketH24ApiBridge'

const H24_WINDOW_MS = 24 * 60 * 60 * 1000

const STREAM_SIGNALS: MarketAnalysisStreamSignal[] = ['LONG', 'SHORT', 'SIDEWAYS']

export interface H24ConclusionPresentation {
  text: string
  pillClass: 'oscillate' | 'bullish' | 'bearish' | 'market-bullish' | 'market-bearish'
}

export interface H24SignalColors {
  long: string
  short: string
  sideways: string
}

export interface H24SignalSegment {
  key: MarketAnalysisStreamSignal
  label: string
  ratio: number
  color: string
}

export function normalizeTokenMarketH24Summary(raw: unknown): TokenMarketH24Summary | undefined {
  return parseTokenMarketH24SummaryFromApi(raw)
}

export function isValidH24Summary(summary: TokenMarketH24Summary | null | undefined): summary is TokenMarketH24Summary {
  return !!summary && normalizeTokenMarketH24Summary(summary) != null
}

function resolveH24Conclusion(sidewaysRatio: number, longCount: number, shortCount: number): TokenMarketH24Conclusion {
  if (sidewaysRatio > 50)
    return 'OSCILLATE'
  if (longCount > shortCount)
    return 'OSCILLATE_BULLISH'
  return 'OSCILLATE_BEARISH'
}

/** 接口 `h24Summary` 缓存未命中时，用已加载的历史信号在本地推算 24h 分布 */
export function computeH24SummaryFromRows(rows: AiMarketDataPayload[]): TokenMarketH24Summary | undefined {
  if (!rows.length)
    return undefined

  const now = Date.now()
  const counts: Record<MarketAnalysisStreamSignal, number> = {
    LONG: 0,
    SHORT: 0,
    SIDEWAYS: 0
  }

  for (const row of rows) {
    const ms = parseAnalysisTimeMs(row.analysisTime)
    if (!Number.isFinite(ms) || now - ms > H24_WINDOW_MS)
      continue
    const signal = normalizeMarketAnalysisStreamSignalFromApi(row.signal)
    counts[signal]++
  }

  const total = counts.LONG + counts.SHORT + counts.SIDEWAYS
  if (!total)
    return undefined

  const sidewaysRatio = $b(counts.SIDEWAYS).div(total).times(100).toNumber()
  return buildTokenMarketH24SummaryFromStreamCounts(
    counts,
    resolveH24Conclusion(sidewaysRatio, counts.LONG, counts.SHORT)
  )
}

/** 从历史分页原始 list（analysis_time 倒序）提取各 symbol 首条有效 h24Summary */
export function extractH24BySymbolFromPageLists(
  pages: Array<{ list?: unknown[] } | null | undefined>,
  symbolByPageIndex: Array<'BTC' | 'ETH'>
): Partial<Record<'BTC' | 'ETH', TokenMarketH24Summary>> {
  const result: Partial<Record<'BTC' | 'ETH', TokenMarketH24Summary>> = {}

  symbolByPageIndex.forEach((symbol, pageIndex) => {
    const list = pages[pageIndex]?.list
    if (!Array.isArray(list))
      return
    for (const item of list) {
      if (!item || typeof item !== 'object')
        continue
      const record = item as Record<string, unknown>
      const h24 = normalizeTokenMarketH24Summary(record.h24Summary ?? record.h24_summary)
      if (h24) {
        result[symbol] = h24
        break
      }
    }
  })

  return result
}

export function formatH24Ratio(value: number | string): string {
  return `${$b(value).toFixed(1)}%`
}

export function getH24ConclusionPresentation(conclusion: TokenMarketH24Conclusion): H24ConclusionPresentation {
  switch (conclusion) {
    case 'OSCILLATE_BULLISH':
      return {
        text: $t('marketAnalysisDialog.h24ConclusionBullish'),
        pillClass: 'bullish'
      }
    case 'OSCILLATE_BEARISH':
      return {
        text: $t('marketAnalysisDialog.h24ConclusionBearish'),
        pillClass: 'bearish'
      }
    case 'BULLISH':
      return {
        text: $t('marketAnalysisDialog.h24ConclusionMarketBullish'),
        pillClass: 'market-bullish'
      }
    case 'BEARISH':
      return {
        text: $t('marketAnalysisDialog.h24ConclusionMarketBearish'),
        pillClass: 'market-bearish'
      }
    default:
      return {
        text: $t('marketAnalysisDialog.h24ConclusionOscillate'),
        pillClass: 'oscillate'
      }
  }
}

const H24_LEGEND_LABEL: Record<MarketAnalysisStreamSignal, () => string> = {
  LONG: () => $t('marketAnalysisDialog.h24LegendLong'),
  SHORT: () => $t('marketAnalysisDialog.h24LegendShort'),
  SIDEWAYS: () => $t('marketAnalysisDialog.h24LegendSideways')
}

export function buildH24SignalSegments(
  summary: TokenMarketH24Summary,
  colors: H24SignalColors
): H24SignalSegment[] {
  return STREAM_SIGNALS.map(key => {
    const colorKey = key.toLowerCase() as keyof H24SignalColors
    return {
      key,
      label: H24_LEGEND_LABEL[key](),
      ratio: readH24RatioByStreamSignal(summary, key),
      color: colors[colorKey]
    }
  })
}

/** 按 LONG → SHORT → SIDEWAYS 顺时针拼接 conic-gradient */
export function buildH24ConicGradient(segments: H24SignalSegment[]): string {
  let cursor = 0
  const stops: string[] = []

  for (const segment of segments) {
    if (segment.ratio <= 0)
      continue
    const next = cursor + (segment.ratio / 100) * 360
    stops.push(`${segment.color} ${cursor}deg ${next}deg`)
    cursor = next
  }

  if (!stops.length)
    return 'conic-gradient(var(--v-border-200) 0deg 360deg)'

  return `conic-gradient(${stops.join(', ')})`
}
