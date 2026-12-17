import type { InjectionKey } from 'vue'
import type { ValueClawChatOpenOptions } from '@/components/ValueClawChat'
import type { TradeMode } from '@/views/user/tradeApi/components/TradeDialog/types'

export type OpenValueClawOptions = ValueClawChatOpenOptions
export interface OpenTradeOptions {
  defaultMode?: TradeMode
  symbol?: string
  vsTokenId?: number | string
  isDialog?: boolean
}

export interface FloatingToolService {
  openAiAssistant: () => void
  openValueClaw: (options?: OpenValueClawOptions) => void
  openMarketAnalysis: () => void
  openTrade: (options?: OpenTradeOptions) => void
}

export const floatingToolServiceKey: InjectionKey<() => FloatingToolService | null> = Symbol('floatingToolService')
