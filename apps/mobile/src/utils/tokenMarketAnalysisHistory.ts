import type { AiMarketDataPayload } from '@/types/aiMarketWs'
import dayjs from 'dayjs'
import { normalizeTokenMarketH24Summary } from '@/pages/home/components/AIGEMs/tokenMarketH24Summary'
import { normalizeAiMarketFinalResult } from '@/utils/aiMarketFinalResult'

const UNIX_MS_SPLIT = 10 ** 12

function toStringArray(value: unknown): string[] {
  if (!Array.isArray(value))
    return []
  return value.map(item => String(item))
}

export function parseAnalysisTimeMs(value: unknown): number {
  if (value == null || value === '')
    return Number.NaN
  if (typeof value === 'number' && Number.isFinite(value))
    return value < UNIX_MS_SPLIT ? value * 1000 : value
  const text = String(value).trim()
  if (!text)
    return Number.NaN
  if (/^\d+$/.test(text)) {
    const n = Number(text)
    if (!Number.isFinite(n))
      return Number.NaN
    return n < UNIX_MS_SPLIT ? n * 1000 : n
  }
  const parsed = dayjs(text).valueOf()
  return Number.isFinite(parsed) ? parsed : Number.NaN
}

function rawAnalysisTimeToString(record: Record<string, unknown>): string {
  const raw = record.analysisTime ?? record.analysis_time
  if (raw == null)
    return ''
  return typeof raw === 'number' && Number.isFinite(raw) ? String(raw) : String(raw).trim()
}

function normalizeNumberLikeField(record: Record<string, unknown>, camelKey: string, snakeKey: string): unknown {
  return record[camelKey] ?? record[snakeKey] ?? ''
}

export function analysisTimesEquivalent(a: string, b: string): boolean {
  if (a === b)
    return true
  const am = parseAnalysisTimeMs(a)
  const bm = parseAnalysisTimeMs(b)
  return Number.isFinite(am) && Number.isFinite(bm) && am === bm
}

export function coerceAiMarketRowAnalysisTime(row: AiMarketDataPayload): AiMarketDataPayload {
  const record = row as unknown as Record<string, unknown>
  return {
    ...row,
    analysisTime: rawAnalysisTimeToString(record)
  }
}

export function normalizeTokenMarketAnalysisRecord(raw: unknown): AiMarketDataPayload | null {
  if (!raw || typeof raw !== 'object')
    return null

  const record = raw as Record<string, unknown>
  const vsTokenIdRaw = record.vsTokenId ?? record.vs_token_id
  const vsTokenId = typeof vsTokenIdRaw === 'number'
    ? vsTokenIdRaw
    : typeof vsTokenIdRaw === 'string' && vsTokenIdRaw.length
      ? Number(vsTokenIdRaw)
      : Number.NaN

  if (!Number.isFinite(vsTokenId))
    return null

  const iconRaw = record.icon
  const iconTrimmed = typeof iconRaw === 'string' ? iconRaw.trim() : ''

  const h24Raw = record.h24Summary ?? record.h24_summary
  const h24Summary = h24Raw == null ? undefined : normalizeTokenMarketH24Summary(h24Raw)

  return {
    vsTokenId,
    symbol: String(record.symbol ?? '').trim().toUpperCase(),
    price: normalizeNumberLikeField(record, 'price', 'price') as number | string,
    klineDiff: normalizeNumberLikeField(record, 'klineDiff', 'kline_diff') as number | string,
    h12ContractInflow: normalizeNumberLikeField(record, 'h12ContractInflow', 'h12_contract_inflow') as number | string,
    h12ContractInflowChange: normalizeNumberLikeField(record, 'h12ContractInflowChange', 'h12_contract_inflow_change') as number | string,
    h12SpotInflow: normalizeNumberLikeField(record, 'h12SpotInflow', 'h12_spot_inflow') as number | string,
    h12SpotInflowChange: normalizeNumberLikeField(record, 'h12SpotInflowChange', 'h12_spot_inflow_change') as number | string,
    h8ContractInflow: normalizeNumberLikeField(record, 'h8ContractInflow', 'h8_contract_inflow') as number | string,
    h1SpotInflow: normalizeNumberLikeField(record, 'h1SpotInflow', 'h1_spot_inflow') as number | string,
    h1SpotInflowChange: normalizeNumberLikeField(record, 'h1SpotInflowChange', 'h1_spot_inflow_change') as number | string,
    h1ContractInflow: normalizeNumberLikeField(record, 'h1ContractInflow', 'h1_contract_inflow') as number | string,
    h1ContractInflowChange: normalizeNumberLikeField(record, 'h1ContractInflowChange', 'h1_contract_inflow_change') as number | string,
    signal: String(record.signal ?? 'HOLD').toUpperCase() as AiMarketDataPayload['signal'],
    supports: toStringArray(record.supports),
    resistances: toStringArray(record.resistances),
    finalResult: normalizeAiMarketFinalResult(record.finalResult ?? record.final_result),
    analysisTime: rawAnalysisTimeToString(record),
    ...(iconTrimmed ? { icon: iconTrimmed } : {}),
    ...(h24Summary ? { h24Summary } : {})
  }
}

export function mergeAiMarketRowIntoSortedHistory(
  prev: AiMarketDataPayload[],
  incoming: AiMarketDataPayload,
  maxRows = 100
): AiMarketDataPayload[] {
  const next: AiMarketDataPayload[] = []
  let replaced = false
  for (const row of prev) {
    if (analysisTimesEquivalent(row.analysisTime, incoming.analysisTime)) {
      next.push(incoming)
      replaced = true
    } else {
      next.push(row)
    }
  }
  if (!replaced)
    next.push(incoming)
  next.sort((a, b) => {
    const bm = parseAnalysisTimeMs(b.analysisTime)
    const am = parseAnalysisTimeMs(a.analysisTime)
    const sortB = Number.isFinite(bm) ? bm : Number.NEGATIVE_INFINITY
    const sortA = Number.isFinite(am) ? am : Number.NEGATIVE_INFINITY
    return sortB - sortA
  })
  return next.slice(0, maxRows)
}
