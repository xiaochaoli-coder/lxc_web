import type { TradeMarketSymbolItem } from '@valulu/api/trade'
import type { TradeType } from '@valulu/api/tradeOrder'

export interface SpotTradeListProps {
  credentialId: string
  vsTokenId?: number | string
  tradeType?: TradeType
  symbols?: TradeMarketSymbolItem[]
}

export interface TradeListLoadedPayload {
  total: number
  updatedAt: number
}

export interface TradeListExpose {
  refresh: () => Promise<unknown> | undefined
  loadMore: () => void
}
