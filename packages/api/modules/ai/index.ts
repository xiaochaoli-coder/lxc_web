import type { LocaleType } from '@valulu/enums'
import type { PageQueryParam, PageResult } from '../types/common'
import type { AiCoinSummarize } from './types'
import { alova } from '../../provider'

export function api_getAiCoinSummarize(vsTokenId: string | number) {
  return alova.Get<AiCoinSummarize>('/ai/getAiCoinSummarize', { params: { vsTokenId } })
}

/** AI 行情分析历史分页：单列排序，与代币详情等板块一致（如 `analysis_time` 倒序） */
export interface TokenMarketAnalysisHistorySorter {
  column: string
  asc: boolean
}

/** AI 代币行情分析历史分页 */
export interface TokenMarketAnalysisHistoryPageBody extends PageQueryParam {
  vsTokenId?: number | string | null
  order?: TokenMarketAnalysisHistorySorter
}

export function api_postTokenMarketAnalysisHistoryPage(data: TokenMarketAnalysisHistoryPageBody) {
  return alova.Post<PageResult<unknown>>('/ai/token-market-analysis/history/page', data)
}

/** 与 WS `finalResult` 一致：BCP 47 语言键 → Markdown 文案 */
export type TokenMarketAnalysisFinalResultBody = Record<LocaleType, string>

/** `/page` 与 WS 返回的旧版 24h 结论枚举（兼容接口） */
export type TokenMarketH24Conclusion
  = | 'OSCILLATE'
    | 'OSCILLATE_BULLISH'
    | 'OSCILLATE_BEARISH'
    | 'BULLISH'
    | 'BEARISH'

/** daily-snapshot `signal` 等新接口字段（与后端 TokenMarket24hConclusionEnum 一致） */
export type TokenMarket24hConclusionEnum
  = | 'LONG'
    | 'SHORT'
    | 'SIDEWAYS'
    | 'LONG_BIASED_SIDEWAYS'
    | 'SHORT_BIASED_SIDEWAYS'

/** `/page` 与 WS 可选字段：过去 24h 信号分布汇总 */
export interface TokenMarketH24Summary {
  buyCount: number
  sellCount: number
  holdCount: number
  total: number
  buyRatio: number | string
  sellRatio: number | string
  holdRatio: number | string
  conclusion: TokenMarketH24Conclusion
}

/**
 * 保存一条 AI 行情分析历史（用于测试/造数）。
 * 字段命名按后端接口使用 snake_case。
 */
export interface TokenMarketAnalysisHistorySaveBody {
  id: number
  vsTokenId: string
  symbol: string
  price: number
  kline_diff: number
  h12_contract_inflow: number
  h12_contract_inflow_change: number
  h12_spot_inflow: number
  h12_spot_inflow_change: number
  h8_contract_inflow: number
  h1_spot_inflow: number
  h1_spot_inflow_change: number
  h1_contract_inflow: number
  h1_contract_inflow_change: number
  signal: string
  supports: string[]
  resistances: string[]
  final_result: TokenMarketAnalysisFinalResultBody
  analysis_time: string
  create_time: string
}

export function api_postTokenMarketAnalysisHistorySave(data: TokenMarketAnalysisHistorySaveBody) {
  return alova.Post('/ai/token-market-analysis/history/save', data)
}

/** 胜率查询：最近 N 小时（默认 24） */
export interface TokenMarketWinRateRequest {
  hours?: number
}

export interface TokenMarketWinRateItemVo {
  total: number
  correct: number
  wrong: number
  pending: number
  winRate: number | string
}

export interface TokenMarketWinRateVo {
  btc: TokenMarketWinRateItemVo
  eth: TokenMarketWinRateItemVo
}

export function api_postTokenMarketAnalysisHistoryWinRate(data?: TokenMarketWinRateRequest) {
  return alova.Post<TokenMarketWinRateVo>('/ai/token-market-analysis/history/win-rate', data ?? {})
}

/** 7 日 8am 快照查询：过去 N 天（默认 7，最大 30） */
export interface TokenMarketDailySnapshotRequest {
  days?: number
}

export interface TokenMarketHourlyClosePriceVo {
  time: number | string
  close: number | string
}

export interface TokenMarketDailySnapshotTokenVo {
  vsTokenId: number
  symbol: string
  snapshotTime: number | string
  signal: TokenMarket24hConclusionEnum
  price: number | string
  dailyChangePct: number | string
  verdict: number
  verdictDesc?: string
  hourlyClosePrices?: TokenMarketHourlyClosePriceVo[]
  conclusionRatio?: number | string
  fourPeriodSignalChain?: TokenMarket24hConclusionEnum[]
}

export interface TokenMarketDailySnapshotVo {
  date: string
  items: TokenMarketDailySnapshotTokenVo[]
}

export function api_postTokenMarketAnalysisHistoryDailySnapshot(data?: TokenMarketDailySnapshotRequest) {
  return alova.Post<TokenMarketDailySnapshotVo[]>('/ai/token-market-analysis/history/daily-snapshot', data ?? {})
}

// 导出类型
export type * from './types'
