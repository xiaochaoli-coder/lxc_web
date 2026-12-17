import type { EventBusKey } from '@vueuse/core'
import { useEventBus } from '@vueuse/core'

export interface FuturesLeverageUpdatedEvent {
  credentialId: string
  symbol: string
}

export type TradeDialogPreOrderRefreshSource
  = | 'cancelOrder'
    | 'chaseOrder'
    | 'quickClose'
    | 'flashClose'
    | 'reverse'
    | 'takeProfitStopLoss'
    | 'leverage'

export interface TradeDialogPreOrderRefreshEvent {
  source: TradeDialogPreOrderRefreshSource
}

const futuresLeverageUpdatedEventBusKey: EventBusKey<FuturesLeverageUpdatedEvent> = Symbol('futures-leverage-updated')
const tradeDialogPreOrderRefreshEventBusKey: EventBusKey<TradeDialogPreOrderRefreshEvent>
  = Symbol('trade-dialog-pre-order-refresh')

export function useFuturesLeverageUpdatedBus() {
  const bus = useEventBus(futuresLeverageUpdatedEventBusKey)

  function emitFuturesLeverageUpdated(event: FuturesLeverageUpdatedEvent) {
    bus.emit(event)
  }

  function onFuturesLeverageUpdated(callback: (event: FuturesLeverageUpdatedEvent) => void) {
    bus.on(callback)
  }

  function offFuturesLeverageUpdated(callback: (event: FuturesLeverageUpdatedEvent) => void) {
    bus.off(callback)
  }

  return {
    emitFuturesLeverageUpdated,
    onFuturesLeverageUpdated,
    offFuturesLeverageUpdated
  }
}

export function useTradeDialogPreOrderRefreshBus() {
  const bus = useEventBus(tradeDialogPreOrderRefreshEventBusKey)

  function emitTradeDialogPreOrderRefresh(event: TradeDialogPreOrderRefreshEvent) {
    bus.emit(event)
  }

  function onTradeDialogPreOrderRefresh(callback: (event: TradeDialogPreOrderRefreshEvent) => void) {
    bus.on(callback)
  }

  function offTradeDialogPreOrderRefresh(callback: (event: TradeDialogPreOrderRefreshEvent) => void) {
    bus.off(callback)
  }

  return {
    emitTradeDialogPreOrderRefresh,
    onTradeDialogPreOrderRefresh,
    offTradeDialogPreOrderRefresh
  }
}
