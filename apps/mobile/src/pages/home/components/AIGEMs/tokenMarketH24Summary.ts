import type { TokenMarketH24Conclusion, TokenMarketH24Summary } from '@valulu/api/ai'
import type { EChartsOption } from 'echarts'
import type { AiMarketDataPayload } from '@/types/aiMarketWs'
import { $t } from '@/utils'
import { parseAnalysisTimeMs } from '@/utils/tokenMarketAnalysisHistory'

const H24_CONCLUSIONS: TokenMarketH24Conclusion[] = [
  'OSCILLATE',
  'OSCILLATE_BULLISH',
  'OSCILLATE_BEARISH',
  'BULLISH',
  'BEARISH'
]
const H24_WINDOW_MS = 24 * 60 * 60 * 1000

export interface H24ConclusionPresentation {
  text: string
  pillClass: 'oscillate' | 'bullish' | 'bearish' | 'market-bullish' | 'market-bearish'
}

export interface H24PieColors {
  buy: string
  hold: string
  sell: string
}

export interface H24SignalSegment {
  key: 'buy' | 'hold' | 'sell'
  label: string
  ratio: number
  color: string
}

function toFiniteNumber(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value))
    return value
  if (typeof value === 'string' && value.trim()) {
    const parsed = Number(value)
    if (Number.isFinite(parsed))
      return parsed
  }
  return null
}

export function normalizeTokenMarketH24Summary(raw: unknown): TokenMarketH24Summary | undefined {
  if (!raw || typeof raw !== 'object')
    return undefined

  const record = raw as Record<string, unknown>
  const conclusionRaw = record.conclusion
  if (typeof conclusionRaw !== 'string' || !H24_CONCLUSIONS.includes(conclusionRaw as TokenMarketH24Conclusion))
    return undefined

  const buyCount = toFiniteNumber(record.buyCount ?? record.buy_count)
  const sellCount = toFiniteNumber(record.sellCount ?? record.sell_count)
  const holdCount = toFiniteNumber(record.holdCount ?? record.hold_count)
  const total = toFiniteNumber(record.total)
  const buyRatio = record.buyRatio ?? record.buy_ratio
  const sellRatio = record.sellRatio ?? record.sell_ratio
  const holdRatio = record.holdRatio ?? record.hold_ratio

  if (
    buyCount == null
    || sellCount == null
    || holdCount == null
    || total == null
    || buyRatio == null
    || sellRatio == null
    || holdRatio == null
  ) {
    return undefined
  }

  return {
    buyCount,
    sellCount,
    holdCount,
    total,
    buyRatio: buyRatio as number | string,
    sellRatio: sellRatio as number | string,
    holdRatio: holdRatio as number | string,
    conclusion: conclusionRaw as TokenMarketH24Conclusion
  }
}

export function isValidH24Summary(summary: TokenMarketH24Summary | null | undefined): summary is TokenMarketH24Summary {
  return !!summary && normalizeTokenMarketH24Summary(summary) != null
}

function normalizeSignalBucket(signal: string | undefined): 'BUY' | 'SELL' | 'HOLD' {
  const upper = String(signal ?? '').toUpperCase()
  if (upper === 'BUY')
    return 'BUY'
  if (upper === 'SELL')
    return 'SELL'
  return 'HOLD'
}

function resolveH24Conclusion(holdRatio: number, buyCount: number, sellCount: number): TokenMarketH24Conclusion {
  if (holdRatio > 50)
    return 'OSCILLATE'
  if (buyCount > sellCount)
    return 'OSCILLATE_BULLISH'
  return 'OSCILLATE_BEARISH'
}

export function computeH24SummaryFromRows(rows: AiMarketDataPayload[]): TokenMarketH24Summary | undefined {
  if (!rows.length)
    return undefined

  const now = Date.now()
  let buyCount = 0
  let sellCount = 0
  let holdCount = 0

  for (const row of rows) {
    const ms = parseAnalysisTimeMs(row.analysisTime)
    if (!Number.isFinite(ms) || now - ms > H24_WINDOW_MS)
      continue
    const bucket = normalizeSignalBucket(row.signal)
    if (bucket === 'BUY')
      buyCount++
    else if (bucket === 'SELL')
      sellCount++
    else
      holdCount++
  }

  const total = buyCount + sellCount + holdCount
  if (!total)
    return undefined

  const buyRatio = $b(buyCount).div(total).times(100)
  const sellRatio = $b(sellCount).div(total).times(100)
  const holdRatio = $b(holdCount).div(total).times(100)

  return {
    buyCount,
    sellCount,
    holdCount,
    total,
    buyRatio: buyRatio.toNumber(),
    sellRatio: sellRatio.toNumber(),
    holdRatio: holdRatio.toNumber(),
    conclusion: resolveH24Conclusion(holdRatio.toNumber(), buyCount, sellCount)
  }
}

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

export function buildH24SignalSegments(
  summary: TokenMarketH24Summary,
  colors: H24PieColors
): H24SignalSegment[] {
  return [
    {
      key: 'buy',
      label: $t('marketAnalysisDialog.h24LegendBuy'),
      ratio: $b(summary.buyRatio).toNumber(),
      color: colors.buy
    },
    {
      key: 'hold',
      label: $t('marketAnalysisDialog.h24LegendHold'),
      ratio: $b(summary.holdRatio).toNumber(),
      color: colors.hold
    },
    {
      key: 'sell',
      label: $t('marketAnalysisDialog.h24LegendSell'),
      ratio: $b(summary.sellRatio).toNumber(),
      color: colors.sell
    }
  ]
}

export function buildH24PieOption(
  summary: TokenMarketH24Summary,
  colors: H24PieColors
): EChartsOption {
  const segments = buildH24SignalSegments(summary, colors)

  return {
    animation: false,
    tooltip: { show: false },
    legend: { show: false },
    series: [
      {
        type: 'pie',
        radius: ['56%', '92%'],
        center: ['50%', '50%'],
        padAngle: 2,
        itemStyle: {
          borderColor: '#fff',
          borderWidth: 2
        },
        label: { show: false },
        labelLine: { show: false },
        emphasis: {
          scale: false,
          focus: 'none'
        },
        data: segments.map(segment => ({
          name: segment.label,
          value: segment.ratio,
          itemStyle: { color: segment.color }
        }))
      }
    ]
  }
}
