import type { TokenMarketH24Summary } from '@valulu/api/ai'
import type { LocaleType } from '@valulu/enums'

export const AI_MARKET_WS_CHANNEL = 'ai-market'

export type AiMarketWsConnectionStatus = 'CONNECTING' | 'OPEN' | 'CLOSED'

export type AiMarketWsMessageType
  = | 'pong'
    | 'subscribe'
    | 'subscribed'
    | 'unsubscribe'
    | 'unsubscribed'
    | 'data'
    | 'error'

export type AiMarketSignal = 'BUY' | 'SELL' | 'HOLD'

export interface AiMarketDataPayload {
  vsTokenId: number
  symbol: string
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
  h24Summary?: TokenMarketH24Summary | null
}

export interface AiMarketSubscribePayload {
  channel: typeof AI_MARKET_WS_CHANNEL
  vsTokenIds: number[]
  auth: {
    token: string
  }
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
