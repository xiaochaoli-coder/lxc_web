import type { TokenMarketH24Conclusion, TokenMarketH24Summary } from '@valulu/api/ai'
import type { MarketAnalysisStreamSignal } from './marketAnalysisStreamSignal'

const H24_CONCLUSIONS: TokenMarketH24Conclusion[] = [
  'OSCILLATE',
  'OSCILLATE_BULLISH',
  'OSCILLATE_BEARISH',
  'BULLISH',
  'BEARISH'
]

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

/** 解析后端 h24Summary 原始对象（字段名与 @valulu/api 一致，集中在此文件） */
export function parseTokenMarketH24SummaryFromApi(raw: unknown): TokenMarketH24Summary | undefined {
  if (!raw || typeof raw !== 'object')
    return undefined

  const record = raw as Record<string, unknown>
  const conclusionRaw = record.conclusion
  if (typeof conclusionRaw !== 'string' || !H24_CONCLUSIONS.includes(conclusionRaw as TokenMarketH24Conclusion))
    return undefined

  const longCount = toFiniteNumber(record.buyCount ?? record.buy_count)
  const shortCount = toFiniteNumber(record.sellCount ?? record.sell_count)
  const sidewaysCount = toFiniteNumber(record.holdCount ?? record.hold_count)
  const total = toFiniteNumber(record.total)
  const longRatio = record.buyRatio ?? record.buy_ratio
  const shortRatio = record.sellRatio ?? record.sell_ratio
  const sidewaysRatio = record.holdRatio ?? record.hold_ratio

  if (
    longCount == null
    || shortCount == null
    || sidewaysCount == null
    || total == null
    || longRatio == null
    || shortRatio == null
    || sidewaysRatio == null
  ) {
    return undefined
  }

  return {
    buyCount: longCount,
    sellCount: shortCount,
    holdCount: sidewaysCount,
    total,
    buyRatio: longRatio as number | string,
    sellRatio: shortRatio as number | string,
    holdRatio: sidewaysRatio as number | string,
    conclusion: conclusionRaw as TokenMarketH24Conclusion
  }
}

export function readH24RatioByStreamSignal(
  summary: TokenMarketH24Summary,
  signal: MarketAnalysisStreamSignal
): number {
  switch (signal) {
    case 'LONG':
      return $b(summary.buyRatio).toNumber()
    case 'SHORT':
      return $b(summary.sellRatio).toNumber()
    case 'SIDEWAYS':
      return $b(summary.holdRatio).toNumber()
  }
}

export function buildTokenMarketH24SummaryFromStreamCounts(
  counts: Record<MarketAnalysisStreamSignal, number>,
  conclusion: TokenMarketH24Conclusion
): TokenMarketH24Summary {
  const total = counts.LONG + counts.SHORT + counts.SIDEWAYS
  const longRatio = $b(counts.LONG).div(total).times(100)
  const shortRatio = $b(counts.SHORT).div(total).times(100)
  const sidewaysRatio = $b(counts.SIDEWAYS).div(total).times(100)

  return {
    buyCount: counts.LONG,
    sellCount: counts.SHORT,
    holdCount: counts.SIDEWAYS,
    total,
    buyRatio: longRatio.toNumber(),
    sellRatio: shortRatio.toNumber(),
    holdRatio: sidewaysRatio.toNumber(),
    conclusion
  }
}
