import type { ValueClawStreamWsCallbacks } from './types'
import { VALUE_CLAW_WS_CHANNEL } from '../../config'
import { buildValueClawWebSocketUrl } from './buildWebSocketUrl'
import { logValueClawStreamWs, logValueClawStreamWsError } from './wsLog'

/**
 * ValueClaw stream WebSocket：应用层先发 subscribe（收到服务端 connected 后）。
 * 心跳 heartbeat 自动回复 pong。
 * 支持同连接追加多个 subscriptionId；重连后按集合全量恢复订阅。
 */
export function createStreamWsBridge(callbacks: ValueClawStreamWsCallbacks) {
  let socket: WebSocket | null = null
  let protocolReady = false
  const desiredSubscriptionIds = new Set<string>()
  let suppressTransportEndedOnce = false

  function detachSocketHandlers(ws: WebSocket | null) {
    if (!ws)
      return
    try {
      ws.onmessage = null
      ws.onerror = null
    } catch {
      // ignore
    }
  }

  function isTransportOpen(): boolean {
    return socket?.readyState === WebSocket.OPEN && protocolReady
  }

  function attachListeners(ws: WebSocket) {
    ws.onmessage = (ev: MessageEvent) => handleIncoming(typeof ev.data === 'string' ? ev.data : '')
    ws.onclose = (ev: CloseEvent) => {
      logValueClawStreamWs(`close code=${ev.code} reason=${ev.reason}`)
      socket = null
      protocolReady = false
      detachSocketHandlers(ws)
      if (suppressTransportEndedOnce) {
        suppressTransportEndedOnce = false
        return
      }
      callbacks.onTransportEnded()
    }
    ws.onerror = () => {
      logValueClawStreamWsError('socket error')
    }
  }

  function trySendSubscribe(subscriptionIds: string[]) {
    if (!socket || socket.readyState !== WebSocket.OPEN || !protocolReady)
      return
    const ids = subscriptionIds.map(id => id.trim()).filter(Boolean)
    if (!ids.length)
      return
    const frame = JSON.stringify({
      type: 'subscribe',
      payload: {
        channel: VALUE_CLAW_WS_CHANNEL,
        subscriptionIds: ids,
        // 兼容旧单值字段
        subscriptionId: ids[0]
      }
    })
    logValueClawStreamWs(frame)
    socket.send(frame)
  }

  function trySendUnsubscribe(subscriptionIds: string[]) {
    if (!socket || socket.readyState !== WebSocket.OPEN || !protocolReady)
      return
    const ids = subscriptionIds.map(id => id.trim()).filter(Boolean)
    if (!ids.length)
      return
    const frame = JSON.stringify({
      type: 'unsubscribe',
      payload: {
        channel: VALUE_CLAW_WS_CHANNEL,
        subscriptionIds: ids
      }
    })
    logValueClawStreamWs(frame)
    socket.send(frame)
  }

  function handleIncoming(raw: string) {
    let msg: Record<string, unknown>
    try {
      msg = JSON.parse(raw) as Record<string, unknown>
    } catch {
      logValueClawStreamWsError(raw)
      return
    }

    logValueClawStreamWs(raw)
    const type = typeof msg.type === 'string' ? msg.type : ''
    switch (type) {
      case 'connected':
        protocolReady = true
        callbacks.onHandshakeConnected()
        if (desiredSubscriptionIds.size)
          trySendSubscribe([...desiredSubscriptionIds])
        break
      case 'subscribed': {
        const payload = msg.payload && typeof msg.payload === 'object'
          ? (msg.payload as Record<string, unknown>)
          : null
        const ids = Array.isArray(payload?.subscriptionIds)
          ? payload.subscriptionIds.filter((id): id is string => typeof id === 'string' && !!id.trim())
          : []
        const single = typeof payload?.subscriptionId === 'string'
          ? payload.subscriptionId.trim()
          : ''
        const snapshot = ids.length ? ids : (single ? [single] : [])
        if (snapshot.length) {
          desiredSubscriptionIds.clear()
          for (const id of snapshot)
            desiredSubscriptionIds.add(id.trim())
        }
        const subId = (ids[ids.length - 1] || single).trim()
        if (subId)
          callbacks.onSubscribed(subId)
        break
      }
      case 'unsubscribed': {
        const payload = msg.payload && typeof msg.payload === 'object'
          ? (msg.payload as Record<string, unknown>)
          : null
        const ids = Array.isArray(payload?.subscriptionIds)
          ? payload.subscriptionIds.filter((id): id is string => typeof id === 'string' && !!id.trim())
          : []
        desiredSubscriptionIds.clear()
        for (const id of ids)
          desiredSubscriptionIds.add(id.trim())
        break
      }
      case 'heartbeat': {
        callbacks.onHeartbeat?.()
        if (socket && socket.readyState === WebSocket.OPEN) {
          try {
            const pong = JSON.stringify({ type: 'pong' })
            logValueClawStreamWs(pong)
            socket.send(pong)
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
        const subscriptionIdRaw = payload?.subscriptionId
        const subscriptionId = (
          typeof subscriptionIdRaw === 'string' || typeof subscriptionIdRaw === 'number'
            ? String(subscriptionIdRaw).trim()
            : ''
        )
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
        const text = typeof msg.message === 'string' ? msg.message : ''
        callbacks.onServerTypedError(text.trim() ? text : 'WebSocket error')
        break
      }
      case 'VALUECLAW_SCHEDULE_TASK_CHANGED': {
        const payload = msg.data && typeof msg.data === 'object'
          ? (msg.data as Record<string, unknown>)
          : null
        const taskIdRaw = payload?.taskId
        const taskId = (
          typeof taskIdRaw === 'string' || typeof taskIdRaw === 'number'
            ? String(taskIdRaw).trim()
            : ''
        )
        if (!taskId)
          return
        const changeType = typeof payload?.changeType === 'string' ? payload.changeType : ''
        const occurredAtRaw = payload?.occurredAt
        const occurredAt = typeof occurredAtRaw === 'number'
          ? occurredAtRaw
          : typeof occurredAtRaw === 'string'
            ? Number(occurredAtRaw)
            : null
        callbacks.onScheduleTaskChanged?.({
          taskId,
          changeType,
          occurredAt: Number.isFinite(occurredAt ?? Number.NaN) ? occurredAt : null
        })
        break
      }
      default:
        break
    }
  }

  function ensureConnected(): void {
    const url = buildValueClawWebSocketUrl()
    if (!url) {
      callbacks.onTransportEnded()
      return
    }
    if (socket?.readyState === WebSocket.OPEN || socket?.readyState === WebSocket.CONNECTING)
      return
    if (socket) {
      detachSocketHandlers(socket)
      socket = null
    }
    protocolReady = false
    logValueClawStreamWs('ensureConnected')
    try {
      const ws = new WebSocket(url)
      socket = ws
      attachListeners(ws)
    } catch {
      logValueClawStreamWsError('ensureConnected failed')
      callbacks.onTransportEnded()
      detachSocketHandlers(socket)
      socket = null
    }
  }

  function subscribe(subscriptionId: string): void {
    const trimmed = subscriptionId.trim()
    if (!trimmed)
      return
    desiredSubscriptionIds.add(trimmed)
    ensureConnected()
    if (protocolReady)
      trySendSubscribe([trimmed])
  }

  function unsubscribe(subscriptionId: string): void {
    const trimmed = subscriptionId.trim()
    if (!trimmed)
      return
    desiredSubscriptionIds.delete(trimmed)
    trySendUnsubscribe([trimmed])
  }

  function closeConnection(): void {
    logValueClawStreamWs('closeConnection')
    if (desiredSubscriptionIds.size)
      trySendUnsubscribe([...desiredSubscriptionIds])
    desiredSubscriptionIds.clear()
    suppressTransportEndedOnce = true
    const active = socket
    if (!active) {
      suppressTransportEndedOnce = false
      protocolReady = false
      return
    }
    if (active.readyState === WebSocket.CLOSED) {
      detachSocketHandlers(active)
      socket = null
      suppressTransportEndedOnce = false
      protocolReady = false
      return
    }
    try {
      if (active.readyState === WebSocket.OPEN || active.readyState === WebSocket.CONNECTING)
        active.close()
    } catch {
      detachSocketHandlers(active)
      socket = null
      suppressTransportEndedOnce = false
      protocolReady = false
    }
  }

  function forgetPendingSubscribe(): void {
    desiredSubscriptionIds.clear()
  }

  return {
    ensureConnected,
    subscribe,
    unsubscribe,
    forgetPendingSubscribe,
    closeConnection,
    isTransportOpen,
    isProtocolReady: () => protocolReady
  }
}
