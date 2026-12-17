/** AI 行情 WebSocket（频道 `ai-market`）消息类型，与 `md/AI 行情 WebSocket 对接文档.md` 一致 */
import type { TokenMarketH24Summary } from '@valulu/api/ai'
import type { LocaleType } from '@valulu/enums'

export const AI_MARKET_WS_CHANNEL = 'ai-market'

export type AiMarketWsMessageType = 'pong' | 'subscribe' | 'subscribed' | 'unsubscribe' | 'unsubscribed' | 'data' | 'error'

export type AiMarketSignal = 'BUY' | 'SELL' | 'HOLD'

/** `type === 'data'` 时 `payload.data` */
export interface AiMarketDataPayload {
  vsTokenId: number
  symbol: string
  /** 币种图标 URL（部分推送/历史可能不下发） */
  icon?: string
  price: number | string
  klineDiff: number | string
  h12ContractInflow: number | string
  h12ContractInflowChange: number | string
  h12SpotInflow: number | string
  h12SpotInflowChange: number | string
  h8ContractInflow: number | string
  h1SpotInflow: number | string
  h1SpotInflowChange: number | string
  h1ContractInflow: number | string
  h1ContractInflowChange: number | string
  signal: AiMarketSignal
  supports: string[]
  resistances: string[]
  finalResult: {
    [key in LocaleType]: string
  }
  analysisTime: string
  /** 历史 `/page` 可能返回；缓存未命中为 null，WS 可能不下发 */
  h24Summary?: TokenMarketH24Summary | null
}

export interface AiMarketSubscribeAuth {
  token: string
}

export interface AiMarketSubscribePayload {
  channel: typeof AI_MARKET_WS_CHANNEL
  vsTokenIds: number[]
  auth: AiMarketSubscribeAuth
}

export interface AiMarketDataEnvelope {
  channel: typeof AI_MARKET_WS_CHANNEL
  data: AiMarketDataPayload
}

export interface AiMarketSubscribedEnvelope {
  channel: typeof AI_MARKET_WS_CHANNEL
  vsTokenIds: number[]
}

export interface AiMarketErrorPayload {
  code: string
  message: string
}

export type AiMarketWsEnvelope
  = | { type: 'pong' }
    | { type: 'subscribe', payload: AiMarketSubscribePayload }
    | { type: 'subscribed', payload: AiMarketSubscribedEnvelope }
    | { type: 'unsubscribe', payload: AiMarketSubscribePayload }
    | { type: 'unsubscribed', payload: AiMarketSubscribedEnvelope }
    | { type: 'data', payload: AiMarketDataEnvelope }
    | { type: 'error', payload: AiMarketErrorPayload }
