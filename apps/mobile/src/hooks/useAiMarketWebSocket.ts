import type { AiMarketDataPayload, AiMarketWsConnectionStatus } from '@/types/aiMarketWs'
import { StorageKeyType } from '@valulu/enums'
import { useWotToast } from '@/hooks/useWotMessage'
import { AI_MARKET_WS_CHANNEL } from '@/types/aiMarketWs'
import { $t } from '@/utils'
import { isH5 } from '@/utils/platform'
import { VUniStorage } from '@/utils/storage'
import { coerceAiMarketRowAnalysisTime, normalizeTokenMarketAnalysisRecord } from '@/utils/tokenMarketAnalysisHistory'

const TOKEN_SUBSCRIBE_MAX = 50
const RECONNECT_DELAY_MS = 3000
const LOG_PREFIX = '[ai-market-ws]'

type SubscribeIntent = { mode: 'all' } | { mode: 'tokens', ids: number[] }

function normalizeStreamServiceBase(raw: string): string | null {
  const trimmed = raw.trim().replace(/\/+$/, '')
  if (!trimmed.length)
    return null

  if (/^wss?:\/\//i.test(trimmed))
    return trimmed

  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed)
      const wsScheme = parsed.protocol === 'https:' ? 'wss:' : 'ws:'
      let path = parsed.pathname.replace(/\/+$/, '')
      if (!path || path === '/')
        path = '/stream'
      return `${wsScheme}//${parsed.host}${path}`
    } catch {
      return null
    }
  }

  if (trimmed.startsWith('/')) {
    const loc = typeof window !== 'undefined' && window.location ? window.location : null
    if (!loc)
      return null
    const wsProto = loc.protocol === 'https:' ? 'wss:' : 'ws:'
    return `${wsProto}//${loc.host}${trimmed}`
  }

  return null
}

function buildAiMarketWebSocketUrl(): string | null {
  const raw = String(
    isH5
      ? (import.meta.env.VITE_STREAM_WS_URL_H5 ?? '')
      : (import.meta.env.VITE_STREAM_WS_URL_APP ?? '')
  ).trim()

  const base = normalizeStreamServiceBase(raw)
  if (!base)
    return null
  return `${base}/ws`
}

function parseIncomingMessage(raw: string): { ok: true, type: string, payload?: unknown } | { ok: false } {
  try {
    const parsed = JSON.parse(raw) as { type?: string, payload?: unknown }
    if (!parsed || typeof parsed !== 'object' || typeof parsed.type !== 'string')
      return { ok: false }
    return { ok: true, type: parsed.type, payload: parsed.payload }
  } catch {
    return { ok: false }
  }
}

function extractDataPayload(payload: unknown): AiMarketDataPayload | null {
  if (!payload || typeof payload !== 'object')
    return null
  const inner = payload as { data?: unknown }
  const row = normalizeTokenMarketAnalysisRecord(inner.data)
  if (!row)
    return null
  return coerceAiMarketRowAnalysisTime(row)
}

function resolveAccountTokenForWs(): string {
  const raw = VUniStorage.get(StorageKeyType.ACCOUNT_TOKEN)
  return typeof raw === 'string' ? raw : ''
}

export function useAiMarketWebSocket() {
  const subscribeIntent = ref<SubscribeIntent>({ mode: 'all' })
  const latestByTokenId = shallowRef<Map<number, AiMarketDataPayload>>(new Map())
  const lastData = shallowRef<AiMarketDataPayload | null>(null)
  const connectionStatus = ref<AiMarketWsConnectionStatus>('CLOSED')

  const toast = useWotToast()

  let socketTask: UniApp.SocketTask | null = null
  let reconnectTimer: ReturnType<typeof setTimeout> | null = null
  let shouldReconnect = false
  let connecting = false

  function buildSubscribeMessage(): string {
    const intent = subscribeIntent.value
    return JSON.stringify({
      type: 'subscribe',
      payload: {
        channel: AI_MARKET_WS_CHANNEL,
        vsTokenIds: intent.mode === 'all' ? [] : intent.ids,
        auth: {
          token: resolveAccountTokenForWs()
        }
      }
    })
  }

  function buildUnsubscribeMessage(): string {
    return JSON.stringify({
      type: 'unsubscribe',
      payload: {
        channel: AI_MARKET_WS_CHANNEL,
        vsTokenIds: [],
        auth: {
          token: resolveAccountTokenForWs()
        }
      }
    })
  }

  function clearReconnectTimer() {
    if (!reconnectTimer)
      return
    clearTimeout(reconnectTimer)
    reconnectTimer = null
  }

  function sendMessage(data: string) {
    if (!socketTask || connectionStatus.value !== 'OPEN')
      return
    socketTask.send({ data })
  }

  function handleServerError(payload: unknown) {
    const data = payload && typeof payload === 'object' ? payload as { code?: string, message?: string } : null
    const code = typeof data?.code === 'string' ? data.code : 'UNKNOWN'
    const fallback = typeof data?.message === 'string' ? data.message : code
    const key = `marketAnalysisDialog.wsError.${code}`
    const translated = $t(key)
    const content = translated === key ? fallback : translated
    toast?.warning({ msg: content })
  }

  function handleIncoming(raw: string) {
    const message = parseIncomingMessage(raw)
    if (!message.ok) {
      const preview = raw.length > 240 ? `${raw.slice(0, 240)}...` : raw
      console.error(LOG_PREFIX, 'parse failed', preview)
      return
    }

    if (message.type === 'pong')
      return

    if (message.type === 'data') {
      const row = extractDataPayload(message.payload)
      if (!row) {
        console.error(LOG_PREFIX, 'data frame missing payload.data', message.payload)
        return
      }
      lastData.value = row
      const next = new Map(latestByTokenId.value)
      next.set(row.vsTokenId, row)
      latestByTokenId.value = next
      return
    }

    if (message.type === 'error')
      handleServerError(message.payload)
  }

  function scheduleReconnect() {
    if (!shouldReconnect || reconnectTimer)
      return
    reconnectTimer = setTimeout(() => {
      reconnectTimer = null
      open()
    }, RECONNECT_DELAY_MS)
  }

  function attachListeners(task: UniApp.SocketTask) {
    task.onOpen(() => {
      connecting = false
      connectionStatus.value = 'OPEN'
      sendMessage(buildSubscribeMessage())
      console.warn(LOG_PREFIX, 'connected')
    })

    task.onMessage(res => {
      const raw = typeof res.data === 'string' ? res.data : ''
      if (!raw)
        return
      handleIncoming(raw)
    })

    task.onClose(() => {
      connecting = false
      socketTask = null
      connectionStatus.value = 'CLOSED'
      scheduleReconnect()
    })

    task.onError(err => {
      console.warn(LOG_PREFIX, 'socket error', err)
    })
  }

  function open() {
    if (socketTask || connecting)
      return

    const url = buildAiMarketWebSocketUrl()
    if (!url) {
      connectionStatus.value = 'CLOSED'
      console.warn(LOG_PREFIX, 'url build failed')
      return
    }

    shouldReconnect = true
    connecting = true
    connectionStatus.value = 'CONNECTING'
    clearReconnectTimer()

    try {
      socketTask = uni.connectSocket({
        url,
        fail: err => {
          connecting = false
          socketTask = null
          connectionStatus.value = 'CLOSED'
          console.warn(LOG_PREFIX, 'connect fail', err)
          scheduleReconnect()
        }
      })
      attachListeners(socketTask)
    } catch (err) {
      connecting = false
      socketTask = null
      connectionStatus.value = 'CLOSED'
      console.warn(LOG_PREFIX, 'connect exception', err)
      scheduleReconnect()
    }
  }

  function close() {
    shouldReconnect = false
    clearReconnectTimer()
    const task = socketTask
    socketTask = null
    connecting = false
    connectionStatus.value = 'CLOSED'
    task?.close({})
  }

  function emitSubscribeIfOpen() {
    if (connectionStatus.value === 'OPEN')
      sendMessage(buildSubscribeMessage())
  }

  function subscribeAll() {
    subscribeIntent.value = { mode: 'all' }
    emitSubscribeIfOpen()
  }

  function subscribeTokens(ids: number[]) {
    const unique = [...new Set(ids)].slice(0, TOKEN_SUBSCRIBE_MAX)
    subscribeIntent.value = { mode: 'tokens', ids: unique }
    emitSubscribeIfOpen()
  }

  function unsubscribeChannel() {
    if (connectionStatus.value === 'OPEN')
      sendMessage(buildUnsubscribeMessage())
  }

  function clearLatest() {
    latestByTokenId.value = new Map()
    lastData.value = null
  }

  function mergeHistoryRows(rows: AiMarketDataPayload[]) {
    if (!rows.length)
      return
    const next = new Map(latestByTokenId.value)
    for (const row of rows) {
      if (row && typeof row.vsTokenId === 'number')
        next.set(row.vsTokenId, row)
    }
    latestByTokenId.value = next
  }

  onBeforeUnmount(close)

  return {
    connectionStatus,
    open,
    close,
    subscribeAll,
    subscribeTokens,
    unsubscribeChannel,
    latestByTokenId,
    clearLatest,
    mergeHistoryRows,
    lastData
  }
}
