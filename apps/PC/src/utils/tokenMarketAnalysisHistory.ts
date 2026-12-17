import type { TokenMarketH24Summary } from '@valulu/api/ai'
import type { AiMarketDataPayload } from '@/types/aiMarketWs'
import dayjs from 'dayjs'
import { normalizeAiMarketFinalResult } from '@/utils/aiMarketFinalResult'

function toStringArray(value: unknown): string[] {
  if (!Array.isArray(value))
    return []
  return value.map(item => String(item))
}

const UNIX_MS_SPLIT = 10 ** 12

/**
 * 将接口 / WS 侧混用的 `analysisTime`（ISO、纯数字毫秒/秒、数字）转为可比较的毫秒，
 * 供列表倒序与时间展示使用。
 */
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

export function analysisTimesEquivalent(a: string, b: string): boolean {
  if (a === b)
    return true
  const am = parseAnalysisTimeMs(a)
  const bm = parseAnalysisTimeMs(b)
  return Number.isFinite(am) && Number.isFinite(bm) && am === bm
}

/** WS `payload.data` 可能仍为 `analysis_time`，与 REST 单列规范对齐 */
export function coerceAiMarketRowAnalysisTime(row: AiMarketDataPayload): AiMarketDataPayload {
  const rec = row as unknown as Record<string, unknown>
  return {
    ...row,
    analysisTime: rawAnalysisTimeToString(rec)
  }
}

/**
 * 将历史接口单条记录规范为与 WS `data` 可用的结构。
 * 先浅拷贝保留后端原始字段；仅覆盖：唯一主键解析 `vsTokenId`、`analysisTime` 字符串、
 * `finalResult` 四语言归一、支撑/阻力数组化、非空 `icon`（避免仅空白污染展示）。
 */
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

  const {
    icon: iconRaw,
    h24Summary: h24SummaryRaw,
    h24_summary: h24SummarySnake,
    symbol: symbolRaw,
    ...restOfRecord
  } = record
  const iconTrimmed = typeof iconRaw === 'string' ? iconRaw.trim() : ''
  const iconOverlay = iconTrimmed.length ? { icon: iconTrimmed } : {}

  const h24Raw = h24SummaryRaw ?? h24SummarySnake
  const h24Overlay = h24Raw != null && typeof h24Raw === 'object'
    ? { h24Summary: h24Raw as TokenMarketH24Summary }
    : {}

  const symbolText = String(symbolRaw ?? '').trim().toUpperCase()

  return {
    ...restOfRecord,
    vsTokenId,
    symbol: symbolText,
    analysisTime: rawAnalysisTimeToString(record),
    finalResult: normalizeAiMarketFinalResult(record.finalResult),
    supports: toStringArray(record.supports),
    resistances: toStringArray(record.resistances),
    ...iconOverlay,
    ...h24Overlay
  } as AiMarketDataPayload
}

/** 将 WS 推送的单条合并进按 `analysisTime` 倒序的列表（同时间覆盖，截断 `maxRows`） */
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
