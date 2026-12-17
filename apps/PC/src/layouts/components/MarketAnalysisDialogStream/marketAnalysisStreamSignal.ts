export type MarketAnalysisStreamSignal = 'LONG' | 'SHORT' | 'SIDEWAYS'

/** 接口 / WS 历史信号值 → 模块内 LONG|SHORT|SIDEWAYS（仅此文件保留旧值映射） */
const STREAM_SIGNAL_FROM_API: Record<string, MarketAnalysisStreamSignal> = {
  BUY: 'LONG',
  SELL: 'SHORT',
  HOLD: 'SIDEWAYS',
  LONG: 'LONG',
  SHORT: 'SHORT',
  SIDEWAYS: 'SIDEWAYS'
}

export function normalizeMarketAnalysisStreamSignalFromApi(
  signal: string | undefined
): MarketAnalysisStreamSignal {
  const key = String(signal ?? '').toUpperCase()
  return STREAM_SIGNAL_FROM_API[key] ?? 'SIDEWAYS'
}

export function isSameMarketAnalysisStreamSignal(
  a: string | undefined,
  b: string | undefined | null
): boolean {
  return normalizeMarketAnalysisStreamSignalFromApi(a) === normalizeMarketAnalysisStreamSignalFromApi(b)
}
