import type { AiMarketDataPayload } from '@/types/aiMarketWs'
import { StorageKeyType } from '@valulu/enums'
import { useWebSocket } from '@vueuse/core'
import { MessagePlugin } from 'tdesign-vue-next'
import { AI_MARKET_WS_CHANNEL } from '@/types/aiMarketWs'
import { normalizeAiMarketFinalResult } from '@/utils/aiMarketFinalResult'
import { VLocalStorage } from '@/utils/storage'
import { coerceAiMarketRowAnalysisTime } from '@/utils/tokenMarketAnalysisHistory'

const TOKEN_SUBSCRIBE_MAX = 50

const LOG_PREFIX = '[ai-market-ws]'

type SubscribeIntent = { mode: 'all' } | { mode: 'tokens', ids: number[] }

function resolveAccountTokenForWs(): string {
  const raw = VLocalStorage.get(StorageKeyType.ACCOUNT_TOKEN)
  return typeof raw === 'string' ? raw : ''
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

function resolveWsVsTokenId(data: AiMarketDataPayload & Record<string, unknown>): number | null {
  if (typeof data.vsTokenId === 'number' && Number.isFinite(data.vsTokenId))
    return data.vsTokenId
  const snake = data.vs_token_id
  if (typeof snake === 'number' && Number.isFinite(snake))
    return snake
  if (typeof snake === 'string' && snake.length) {
    const n = Number(snake)
    return Number.isFinite(n) ? n : null
  }
  return null
}

function extractDataPayload(payload: unknown): AiMarketDataPayload | null {
  if (!payload || typeof payload !== 'object')
    return null
  const inner = payload as { data?: AiMarketDataPayload & Record<string, unknown> }
  if (!inner.data)
    return null
  const raw = inner.data
  const vsTokenId = resolveWsVsTokenId(raw)
  if (vsTokenId == null)
    return null
  const row = coerceAiMarketRowAnalysisTime({
    ...raw,
    vsTokenId,
    finalResult: normalizeAiMarketFinalResult(raw.finalResult as unknown)
  })
  return row
}

export function useAiMarketWebSocket() {
  const subscribeIntent = ref<SubscribeIntent>({ mode: 'all' })
  const latestByTokenId = shallowRef<Map<number, AiMarketDataPayload>>(new Map())
  const lastData = shallowRef<AiMarketDataPayload | null>(null)
  /**
   * `useWebSocket().status` 在自动重连场景下偶发与真实收包状态不同步；
   * 对外暴露自维护状态，确保 UI 在成功重连并收到消息后能及时回到 OPEN。
   */
  const connectionStatus = ref<'CONNECTING' | 'OPEN' | 'CLOSED'>('CLOSED')

  function buildSubscribeMessage(): string {
    const intent = subscribeIntent.value
    const vsTokenIds = intent.mode === 'all' ? [] : intent.ids
    return JSON.stringify({
      type: 'subscribe',
      payload: {
        channel: AI_MARKET_WS_CHANNEL,
        vsTokenIds,
        auth: {
          token: resolveAccountTokenForWs()
        }
      }
    })
  }

  const { status, open, close, send } = useWebSocket(`${import.meta.env.VITE_STREAM_WS_URL}/ws`, {
    immediate: false,
    autoReconnect: {
      retries: Number.POSITIVE_INFINITY,
      delay: 3000
    },
    onConnected(ws) {
      connectionStatus.value = 'OPEN'
      const intent = subscribeIntent.value
      const subscribeBody = buildSubscribeMessage()
      console.warn(LOG_PREFIX, 'connected', {
        url: `${import.meta.env.VITE_STREAM_WS_URL}/ws`,
        mode: intent.mode,
        vsTokenIds: intent.mode === 'tokens' ? intent.ids : 'all'
      })
      ws.send(subscribeBody)
      console.warn(LOG_PREFIX, 'subscribe sent', subscribeBody)
    },
    onDisconnected(_ws, event) {
      connectionStatus.value = 'CLOSED'
      console.warn(LOG_PREFIX, 'disconnected', {
        code: event.code,
        reason: event.reason || '(empty)',
        wasClean: event.wasClean
      })
    },
    onError(_ws, event) {
      console.error(LOG_PREFIX, 'socket error', event.type)
    },
    onMessage(_ws, event) {
      connectionStatus.value = 'OPEN'
      const raw = event.data
      if (typeof raw !== 'string') {
        console.warn(LOG_PREFIX, 'skip non-string frame', typeof raw)
        return
      }

      const msg = parseIncomingMessage(raw)
      if (!msg.ok) {
        const preview = raw.length > 240 ? `${raw.slice(0, 240)}…` : raw
        console.error(LOG_PREFIX, 'parse failed', preview)
        return
      }

      if (msg.type === 'pong') {
        if (import.meta.env.DEV)
          console.warn(LOG_PREFIX, 'pong')
        return
      }

      if (msg.type === 'subscribed')
        console.warn(LOG_PREFIX, 'subscribed', msg.payload)

      if (msg.type === 'unsubscribed')
        console.warn(LOG_PREFIX, 'unsubscribed', msg.payload)

      if (msg.type === 'data') {
        const row = extractDataPayload(msg.payload)
        if (!row) {
          console.error(LOG_PREFIX, 'data frame missing payload.data', msg.payload)
          return
        }
        if (import.meta.env.DEV)
          console.warn(LOG_PREFIX, 'data', { vsTokenId: row.vsTokenId, symbol: row.symbol, row })
        lastData.value = row
        const next = new Map(latestByTokenId.value)
        next.set(row.vsTokenId, row)
        latestByTokenId.value = next
        return
      }

      if (msg.type === 'error') {
        const payload = msg.payload as { code?: string, message?: string } | undefined
        const code = typeof payload?.code === 'string' ? payload.code : 'UNKNOWN'
        const fallback = typeof payload?.message === 'string' ? payload.message : code
        console.error(LOG_PREFIX, 'server error', { code, message: fallback })
        const key = `marketAnalysisDialog.wsError.${code}` as const
        const translated = $t(key)
        const content = translated === key ? fallback : translated
        MessagePlugin.error(content).then()
      }
    }
  })

  watch(status, value => {
    if (value === 'CONNECTING') {
      connectionStatus.value = value
      return
    }
    if (value === 'CLOSED' && connectionStatus.value !== 'OPEN')
      connectionStatus.value = value
  }, { immediate: true })

  function emitSubscribeIfOpen() {
    if (status.value === 'OPEN')
      send(buildSubscribeMessage())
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
    if (status.value !== 'OPEN')
      return
    const body = JSON.stringify({
      type: 'unsubscribe',
      payload: {
        channel: AI_MARKET_WS_CHANNEL,
        vsTokenIds: [],
        auth: {
          token: resolveAccountTokenForWs()
        }
      }
    })
    send(body)
    console.warn(LOG_PREFIX, 'unsubscribe channel sent', body)
  }

  function clearLatest() {
    latestByTokenId.value = new Map()
    lastData.value = null
  }

  /** 合并历史分页结果；同 `vsTokenId` 后出现的记录覆盖先前的 */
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

  function openWithLog(...args: Parameters<typeof open>) {
    console.warn(LOG_PREFIX, 'open()')
    connectionStatus.value = 'CONNECTING'
    open(...args)
  }

  function closeWithLog(...args: Parameters<typeof close>) {
    console.warn(LOG_PREFIX, 'close()')
    connectionStatus.value = 'CLOSED'
    close(...args)
  }

  return {
    connectionStatus,
    open: openWithLog,
    close: closeWithLog,
    subscribeAll,
    subscribeTokens,
    unsubscribeChannel,
    latestByTokenId,
    clearLatest,
    mergeHistoryRows,
    lastData
  }
}
