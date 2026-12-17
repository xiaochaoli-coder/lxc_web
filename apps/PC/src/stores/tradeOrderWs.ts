import type { TradeOrderStatusPush } from '@valulu/api/tradeOrder'
import { defineStore } from 'pinia'
import { useTradeOrderWebSocket } from '@/hooks/useTradeOrderWebSocket'
import { useUserStore } from './user'

type OrderStatusListener = (payload: TradeOrderStatusPush) => void
type ReconnectSyncListener = () => void
type OrderListRefreshListener = () => void

export const useTradeOrderWsStore = defineStore('tradeOrderWs', () => {
  const userStore = useUserStore()
  const orderStatusListeners = new Set<OrderStatusListener>()
  const reconnectSyncListeners = new Set<ReconnectSyncListener>()
  const orderListRefreshListeners = new Set<OrderListRefreshListener>()

  const {
    status,
    ready,
    reconnectPaused,
    openConnection,
    closeConnection
  } = useTradeOrderWebSocket({
    onOrderStatus: payload => {
      orderStatusListeners.forEach(listener => listener(payload))
    },
    onReconnected: () => {
      reconnectSyncListeners.forEach(listener => listener())
    }
  })

  function connect() {
    if (!userStore.isLogin)
      return

    openConnection()
  }

  function disconnect() {
    closeConnection()
  }

  function subscribeOrderStatus(listener: OrderStatusListener) {
    orderStatusListeners.add(listener)
    return () => orderStatusListeners.delete(listener)
  }

  function registerSyncOnReconnect(listener: ReconnectSyncListener) {
    reconnectSyncListeners.add(listener)
    return () => reconnectSyncListeners.delete(listener)
  }

  function notifyOrderListRefresh() {
    orderListRefreshListeners.forEach(listener => listener())
  }

  function subscribeOrderListRefresh(listener: OrderListRefreshListener) {
    orderListRefreshListeners.add(listener)
    return () => orderListRefreshListeners.delete(listener)
  }

  return {
    status,
    ready,
    reconnectPaused,
    connect,
    disconnect,
    subscribeOrderStatus,
    registerSyncOnReconnect,
    notifyOrderListRefresh,
    subscribeOrderListRefresh
  }
})
