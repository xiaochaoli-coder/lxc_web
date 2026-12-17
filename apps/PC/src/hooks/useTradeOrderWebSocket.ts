import type { TradeOrderStatusPush } from '@valulu/api/tradeOrder'
import type { UseWebSocketReturn } from '@vueuse/core'
import type { Ref } from 'vue'
import { StorageKeyType } from '@valulu/enums'
import { useWebSocket } from '@vueuse/core'
import { MessagePlugin } from 'tdesign-vue-next'
import { VLocalStorage } from '@/utils/storage'

const CONNECTION_LIMIT_CODE = 'CONNECTION_LIMIT_EXCEEDED'
const MAX_RECONNECT_DELAY_MS = 30000
const BASE_RECONNECT_DELAY_MS = 1000

interface TradeOrderWsMessage {
  type?: string
  payload?: {
    code?: string
    message?: string
    channel?: string
    data?: TradeOrderStatusPush
  }
}

export interface UseTradeOrderWebSocketOptions {
  onOrderStatus?: (payload: TradeOrderStatusPush) => void
  onReconnected?: () => void
}

export function resolveTradeOrderWsUrl() {
  const accessToken = VLocalStorage.get(StorageKeyType.ACCOUNT_TOKEN)
  const url = new URL(`${import.meta.env.VITE_VALUECLAW_SSE_BASE_URL}/ws/trade`, location.origin)
  if (accessToken)
    url.searchParams.set('accessToken', accessToken)
  return url.toString()
}

function parseTradeOrderWsMessage(raw: string): TradeOrderWsMessage | null {
  try {
    return JSON.parse(raw) as TradeOrderWsMessage
  } catch {
    return null
  }
}

function resolveReconnectDelay(retries: number) {
  return Math.min(BASE_RECONNECT_DELAY_MS * 2 ** retries, MAX_RECONNECT_DELAY_MS)
}

export function useTradeOrderWebSocket(
  options: UseTradeOrderWebSocketOptions = {}
): UseWebSocketReturn<unknown> & {
  ready: Ref<boolean>
  reconnectPaused: Ref<boolean>
  openConnection: () => void
  closeConnection: () => void
  refreshUrlAndReconnect: () => void
} {
  const ready = ref(false)
  const reconnectPaused = ref(false)
  const hasConnectedOnce = ref(false)
  const reconnectAttempts = ref(0)
  const wsUrl = ref(resolveTradeOrderWsUrl())
  let reconnectTimer: ReturnType<typeof setTimeout> | null = null
  let manualClose = false

  function clearReconnectTimer() {
    if (reconnectTimer) {
      clearTimeout(reconnectTimer)
      reconnectTimer = null
    }
  }

  const ws = useWebSocket(wsUrl, {
    immediate: false,
    autoReconnect: false,
    onMessage(_instance, event) {
      if (typeof event.data !== 'string')
        return

      const message = parseTradeOrderWsMessage(event.data)
      if (!message?.type)
        return

      if (message.type === 'connected') {
        ready.value = true
        return
      }

      if (message.type === 'heartbeat') {
        ws.send(JSON.stringify({ type: 'pong' }))
        return
      }

      if (message.type === 'error') {
        const code = message.payload?.code
        if (code === CONNECTION_LIMIT_CODE) {
          reconnectPaused.value = true
          clearReconnectTimer()
          MessagePlugin.error(message.payload?.message ?? $t('user.tradeOrderWsConnectionLimit')).then()
          manualClose = true
          ws.close()
          return
        }
        if (message.payload?.message) {
          MessagePlugin.error(message.payload.message).then()
        }
        return
      }

      if (message.type !== 'data' || message.payload?.channel !== 'trade' || message.payload.data?.type !== 'ORDER_STATUS')
        return

      options.onOrderStatus?.(message.payload.data)
    }
  })

  function scheduleReconnect() {
    if (manualClose || reconnectPaused.value)
      return

    clearReconnectTimer()
    const delay = resolveReconnectDelay(reconnectAttempts.value)
    reconnectAttempts.value += 1
    reconnectTimer = setTimeout(() => {
      if (manualClose || reconnectPaused.value)
        return

      wsUrl.value = resolveTradeOrderWsUrl()
      ws.open()
    }, delay)
  }

  watch(() => ws.status.value, (status, prevStatus) => {
    if (status === 'OPEN') {
      reconnectAttempts.value = 0
      clearReconnectTimer()

      if (hasConnectedOnce.value && prevStatus !== 'OPEN')
        options.onReconnected?.()

      hasConnectedOnce.value = true
      return
    }

    if (status === 'CLOSED') {
      ready.value = false
      if (!manualClose)
        scheduleReconnect()
    }
  })

  function openConnection() {
    if (reconnectPaused.value)
      return

    if (ws.status.value === 'OPEN' || ws.status.value === 'CONNECTING')
      return

    manualClose = false
    wsUrl.value = resolveTradeOrderWsUrl()
    ws.open()
  }

  function closeConnection() {
    manualClose = true
    clearReconnectTimer()
    ready.value = false
    hasConnectedOnce.value = false
    reconnectAttempts.value = 0
    ws.close()
  }

  function refreshUrlAndReconnect() {
    reconnectPaused.value = false
    manualClose = false
    clearReconnectTimer()
    wsUrl.value = resolveTradeOrderWsUrl()

    if (ws.status.value === 'OPEN' || ws.status.value === 'CONNECTING') {
      ws.close()
      nextTick(() => openConnection())
      return
    }

    openConnection()
  }

  onScopeDispose(() => {
    clearReconnectTimer()
  })

  return {
    ...ws,
    ready,
    reconnectPaused,
    openConnection,
    closeConnection,
    refreshUrlAndReconnect
  }
}
