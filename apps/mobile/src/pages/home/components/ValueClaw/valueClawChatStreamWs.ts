import { StorageKeyType } from '@valulu/enums'
import { $t } from '@/utils'
import { isH5 } from '@/utils/platform'
import { VUniStorage } from '@/utils/storage'

const VALUE_CLAW_WS_CHANNEL = 'valueclaw' as const

const DEBUG_STRING_MAX = 280

interface RuntimeLocationLike {
  protocol?: string
  host?: string
}

/**
 * 日志输出用：保留主机与路径，query 中的 accessToken 替换为 ***。
 */
export function sanitizeValueClawWsUrlForLog(wsUrl: string): string {
  try {
    const parsed = new URL(wsUrl)
    if (parsed.searchParams.has('accessToken'))
      parsed.searchParams.set('accessToken', '***')
    return parsed.toString()
  } catch {
    return wsUrl.replace(/accessToken=[^&]*/i, 'accessToken=***')
  }
}

function viteStreamWsUrlHint(): string {
  const app = String(import.meta.env.VITE_STREAM_WS_URL_APP ?? '').trim()
  const h5 = String(import.meta.env.VITE_STREAM_WS_URL_H5 ?? '').trim()
  return isH5
    ? `H5 VITE_STREAM_WS_URL_H5=${h5.length ? h5 : '(未配置)'}`
    : `APP VITE_STREAM_WS_URL_APP=${app.length ? app : '(未配置)'}`
}

/**
 * 将 stream 环境变量规范为 stream 服务「路径前缀」（不含末尾 /ws/valueclaw）。
 * - ws(s)://…
 * - http(s)://host[:port][/path] → 换成 ws(s)；仅 host 或路径为 / 时默认补 /stream
 * - /stream：仅 H5，用当前页 origin 拼接
 */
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
    const loc = window.location
    if (isH5 && loc?.protocol && loc.host) {
      const wsProto = loc.protocol === 'https:' ? 'wss:' : 'ws:'
      return `${wsProto}//${loc.host}${trimmed}`
    }
    return null
  }

  return null
}

export interface ValueClawWsServerErrorInfo {
  /** 用于 Toast 主文案 */
  summary: string
  /** 附加行（code、payload 等），用于 Toast 第二段与日志 */
  detailLines: string[]
  /** 服务端下发的原始帧（解析后的对象），仅供调试日志 */
  rawFrame: Record<string, unknown>
}

function truncateDebugText(text: string, max = DEBUG_STRING_MAX): string {
  if (text.length <= max)
    return text
  return `${text.slice(0, max)}…`
}

function stringifyUnknown(value: unknown): string {
  if (value === undefined)
    return 'undefined'
  if (value === null)
    return 'null'
  if (typeof value === 'string')
    return truncateDebugText(value)
  try {
    return truncateDebugText(JSON.stringify(value))
  } catch {
    return truncateDebugText(String(value))
  }
}

/**
 * 解析服务端 `{ type: 'error', ... }`，兼容文档仅有 message，以及 payload 内 code/detail 等扩展字段。
 */
function parseServerErrorFrame(msg: Record<string, unknown>): ValueClawWsServerErrorInfo {
  const detailLines: string[] = []
  const rootMessage = typeof msg.message === 'string' ? msg.message.trim() : ''

  const payload = msg.payload && typeof msg.payload === 'object'
    ? msg.payload as Record<string, unknown>
    : null

  if (payload) {
    const code = payload.code ?? payload.errorCode ?? payload.errCode ?? payload.status
    if (code !== undefined && code !== null && `${code}`.length)
      detailLines.push(`code: ${stringifyUnknown(code)}`)

    const payloadMsg = typeof payload.message === 'string' ? payload.message.trim() : ''
    if (payloadMsg.length && payloadMsg !== rootMessage)
      detailLines.push(`payload.message: ${truncateDebugText(payloadMsg)}`)

    const nestedErr = payload.error
    if (nestedErr !== undefined && nestedErr !== null)
      detailLines.push(`error: ${stringifyUnknown(nestedErr)}`)

    const detail = payload.detail ?? payload.reason ?? payload.description ?? payload.data
    if (detail !== undefined && detail !== null && `${detail}`.trim().length)
      detailLines.push(`detail: ${stringifyUnknown(detail)}`)
  }

  const reservedKeys = new Set(['type', 'message', 'payload'])
  for (const key of Object.keys(msg).sort()) {
    if (reservedKeys.has(key))
      continue
    detailLines.push(`${key}: ${stringifyUnknown(msg[key])}`)
  }

  let summary = rootMessage
  if (!summary.length && payload) {
    const payloadMsg = typeof payload.message === 'string' ? payload.message.trim() : ''
    summary = payloadMsg
  }
  if (!summary.length)
    summary = $t('valueClaw.streamServerErrorNoMessage')

  return {
    summary,
    detailLines,
    rawFrame: msg
  }
}

const WS_SERVER_ERROR_TOAST_CHAR_LIMIT = 900

/** 将服务端 error 帧格式化为多行 Toast 文案（截断防止过长） */
export function formatValueClawWsServerErrorForToast(info: ValueClawWsServerErrorInfo): string {
  const lines = [info.summary, ...info.detailLines].filter(line => line.trim().length)
  const body = lines.join('\n')
  if (body.length <= WS_SERVER_ERROR_TOAST_CHAR_LIMIT)
    return body
  return `${body.slice(0, WS_SERVER_ERROR_TOAST_CHAR_LIMIT)}…`
}

export interface ValueClawWsCallbacks {
  onHandshakeConnected: () => void
  onSubscribed: (subscriptionId: string) => void
  onHeartbeat?: () => void
  onStreamDelta: (args: {
    subscriptionId: string
    messageId: string
    data: string
  }) => void
  onServerTypedError: (info: ValueClawWsServerErrorInfo) => void
  onTransportEnded: () => void
}

/**
 * 末端路径：`…/ws/valueclaw?accessToken=`。
 * - **App**：`VITE_STREAM_WS_URL_APP`（根 `.env`）；可为 `http(s)://host:port`（默认路径 `/stream`）或带路径 / 完整 ws(s)。
 * - **H5**：`VITE_STREAM_WS_URL_H5`（`.env.development` / `.env.*Production`）；常用相对路径 `/stream` 走当前域名代理。
 */
export function buildValueClawWebSocketUrl(): string | null {
  const tokenRaw = VUniStorage.get(StorageKeyType.ACCOUNT_TOKEN) ?? ''
  const token = tokenRaw.trim()
  if (!token)
    return null

  const raw = String(
    isH5
      ? (import.meta.env.VITE_STREAM_WS_URL_H5 ?? '')
      : (import.meta.env.VITE_STREAM_WS_URL_APP ?? '')
  ).trim().replace(/\/+$/, '')
  if (!raw)
    return null

  const base = normalizeStreamServiceBase(raw)
  if (!base)
    return null

  return `${base}/ws/valueclaw?accessToken=${encodeURIComponent(token)}`
}

/** 当前生效的环境变量原始配置（不含 token），仅用于调试日志 */
export function getValueClawWsEnvSourceHint(): string {
  return viteStreamWsUrlHint()
}

export function createValueClawChatWebSocketBridge(callbacks: ValueClawWsCallbacks) {
  let socketTask: UniApp.SocketTask | null = null
  let protocolReady = false
  let pendingSubscribeId: string | null = null
  let suppressTransportEndedOnce = false
  /** TCP 已 open，且未处于下一次连接的中途 */
  let tcpOpen = false
  let connecting = false
  /** 最近一次发起连接时的脱敏 URL，供 onOpen 日志对齐 */
  let lastWsAttemptUrlForLog = ''

  function handleIncoming(raw: string) {
    let msg: Record<string, unknown>
    try {
      msg = JSON.parse(raw) as Record<string, unknown>
    } catch {
      return
    }
    const type = typeof msg.type === 'string' ? msg.type : ''
    switch (type) {
      case 'connected':
        protocolReady = true
        callbacks.onHandshakeConnected()
        if (pendingSubscribeId)
          trySendSubscribe(pendingSubscribeId)
        break
      case 'subscribed': {
        const payload = msg.payload && typeof msg.payload === 'object'
          ? (msg.payload as Record<string, unknown>)
          : null
        const subId = typeof payload?.subscriptionId === 'string'
          ? payload.subscriptionId.trim()
          : ''
        if (subId)
          callbacks.onSubscribed(subId)
        break
      }
      case 'heartbeat': {
        callbacks.onHeartbeat?.()
        if (socketTask && tcpOpen) {
          try {
            socketTask.send({
              data: JSON.stringify({ type: 'pong' })
            })
          } catch {
            // ignore
          }
        }
        break
      }
      case 'data': {
        const payload = msg.payload && typeof msg.payload === 'object'
          ? (msg.payload as Record<string, unknown>)
          : null
        const channel = typeof payload?.channel === 'string' ? payload.channel : ''
        const subscriptionId = typeof payload?.subscriptionId === 'string' ? payload.subscriptionId : ''
        const messageIdRaw = payload?.messageId
        const messageId = (
          typeof messageIdRaw === 'string' || typeof messageIdRaw === 'number'
            ? String(messageIdRaw).trim()
            : ''
        )
        const delta = typeof payload?.data === 'string' ? payload.data : ''
        if (channel !== VALUE_CLAW_WS_CHANNEL || !subscriptionId.trim() || !messageId.trim())
          return
        callbacks.onStreamDelta({
          subscriptionId: subscriptionId.trim(),
          messageId: messageId.trim(),
          data: delta
        })
        break
      }
      case 'error': {
        callbacks.onServerTypedError(parseServerErrorFrame(msg))
        break
      }
      default:
        break
    }
  }

  function trySendSubscribe(subscriptionId: string) {
    if (!socketTask || !tcpOpen || !protocolReady)
      return
    const trimmed = subscriptionId.trim()
    if (!trimmed)
      return
    socketTask.send({
      data: JSON.stringify({
        type: 'subscribe',
        payload: {
          channel: VALUE_CLAW_WS_CHANNEL,
          subscriptionId: trimmed
        }
      })
    })
  }

  function attachListeners(task: UniApp.SocketTask) {
    task.onOpen(() => {
      connecting = false
      tcpOpen = true
      if (lastWsAttemptUrlForLog.length)
        console.warn('[ValueClaw][WS][open]', 'TCP 已连接', { url: lastWsAttemptUrlForLog })
    })
    task.onMessage(res => {
      const data = typeof res.data === 'string' ? res.data : ''
      handleIncoming(data)
    })
    task.onClose(() => {
      connecting = false
      tcpOpen = false
      protocolReady = false
      const endedTask = socketTask
      socketTask = null
      if (endedTask !== task)
        return
      if (suppressTransportEndedOnce) {
        suppressTransportEndedOnce = false
        return
      }
      callbacks.onTransportEnded()
    })
    task.onError(err => {
      console.warn('[ValueClaw][WS][socket-task-error]', {
        url: lastWsAttemptUrlForLog || '(unknown)',
        err
      })
    })
  }

  function ensureConnected(): void {
    const url = buildValueClawWebSocketUrl()
    if (!url) {
      lastWsAttemptUrlForLog = ''
      const rawConfigured = String(
        isH5
          ? (import.meta.env.VITE_STREAM_WS_URL_H5 ?? '')
          : (import.meta.env.VITE_STREAM_WS_URL_APP ?? '')
      ).trim()
      const needsAbsoluteAppUrl = rawConfigured.startsWith('/') && !isH5
      console.warn('[ValueClaw][WS][connect]', 'URL 构建失败，未发起连接', {
        envSource: getValueClawWsEnvSourceHint(),
        hasAccountToken: Boolean(String(VUniStorage.get(StorageKeyType.ACCOUNT_TOKEN) ?? '').trim()),
        hint: needsAbsoluteAppUrl
          ? 'App 端不支持相对路径，请在根 .env 配置 VITE_STREAM_WS_URL_APP 为完整 http(s) 或 ws(s) 地址'
          : rawConfigured.match(/^https?:\/\//i)
            ? '请检查 VITE_STREAM_WS_URL_* 是否为合法 URL'
            : '请检查对应模式的 VITE_STREAM_WS_URL_APP / VITE_STREAM_WS_URL_H5（支持 ws(s)://、http(s)://、H5 可用 /stream）'
      })
      callbacks.onTransportEnded()
      return
    }
    if ((socketTask && tcpOpen) || connecting)
      return

    if (socketTask) {
      suppressTransportEndedOnce = true
      try {
        socketTask.close({})
      } catch {
        // ignore
      }
      socketTask = null
    }

    protocolReady = false
    tcpOpen = false
    connecting = true

    lastWsAttemptUrlForLog = sanitizeValueClawWsUrlForLog(url)
    console.warn('[ValueClaw][WS][connect]', '发起 uni.connectSocket', {
      url: lastWsAttemptUrlForLog,
      envSource: getValueClawWsEnvSourceHint()
    })

    try {
      socketTask = uni.connectSocket({
        url,
        fail: err => {
          connecting = false
          tcpOpen = false
          socketTask = null
          protocolReady = false
          console.warn('[ValueClaw][WS][connect-fail]', {
            url: lastWsAttemptUrlForLog || sanitizeValueClawWsUrlForLog(url),
            envSource: getValueClawWsEnvSourceHint(),
            err
          })
          callbacks.onTransportEnded()
        }
      })
      attachListeners(socketTask)
    } catch (err) {
      connecting = false
      tcpOpen = false
      socketTask = null
      protocolReady = false
      console.warn('[ValueClaw][WS][connect-exception]', {
        url: lastWsAttemptUrlForLog,
        envSource: getValueClawWsEnvSourceHint(),
        err
      })
      callbacks.onTransportEnded()
    }
  }

  function subscribe(subscriptionId: string): void {
    pendingSubscribeId = subscriptionId.trim() || null
    if (!pendingSubscribeId)
      return
    ensureConnected()
    if (protocolReady && tcpOpen)
      trySendSubscribe(pendingSubscribeId)
  }

  function closeConnection(): void {
    pendingSubscribeId = null
    suppressTransportEndedOnce = true
    const active = socketTask
    if (!active) {
      suppressTransportEndedOnce = false
      protocolReady = false
      tcpOpen = false
      connecting = false
      return
    }
    try {
      active.close({})
    } catch {
      suppressTransportEndedOnce = false
      socketTask = null
      protocolReady = false
      tcpOpen = false
      connecting = false
    }
  }

  function forgetPendingSubscribe(): void {
    pendingSubscribeId = null
  }

  return {
    ensureConnected,
    subscribe,
    forgetPendingSubscribe,
    closeConnection,
    isProtocolReady: () => protocolReady
  }
}
