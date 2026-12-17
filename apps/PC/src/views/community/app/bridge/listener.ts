import { WEBVIEW_MESSAGE_EVENT } from './enum'

export interface AppMessagePayload {
  eventType: string
  [key: string]: unknown
}

export type AppMessageHandler = (payload: AppMessagePayload) => void | Promise<void>

declare global {
  interface Window {
    __onUniAppMessage?: (data: unknown) => void
  }
}

const handlerMap = new Map<string, Set<AppMessageHandler>>()
let subscriberCount = 0
let globalListenersActive = false

function parseAppMessage(raw: unknown): AppMessagePayload | null {
  let data: Record<string, unknown> | null = null

  if (typeof raw === 'string') {
    try {
      data = JSON.parse(raw) as Record<string, unknown>
    } catch {
      return null
    }
  } else if (raw && typeof raw === 'object') {
    data = raw as Record<string, unknown>
  }

  if (!data?.eventType || typeof data.eventType !== 'string') return null
  return data as AppMessagePayload
}

function dispatchPayload(raw: unknown) {
  const payload = parseAppMessage(raw)
  if (!payload) return

  const handlers = handlerMap.get(payload.eventType)
  if (!handlers?.size) return

  handlers.forEach(handler => {
    handler(payload)
  })
}

function onWindowMessage(event: MessageEvent) {
  dispatchPayload(event.data)
}

function onCustomEvent(event: Event) {
  dispatchPayload((event as CustomEvent).detail)
}

function startGlobalListeners() {
  if (globalListenersActive) return
  globalListenersActive = true
  window.addEventListener('message', onWindowMessage)
  window.addEventListener(WEBVIEW_MESSAGE_EVENT, onCustomEvent)
  window.__onUniAppMessage = dispatchPayload
}

function stopGlobalListeners() {
  if (!globalListenersActive) return
  globalListenersActive = false
  window.removeEventListener('message', onWindowMessage)
  window.removeEventListener(WEBVIEW_MESSAGE_EVENT, onCustomEvent)
  if (window.__onUniAppMessage === dispatchPayload) {
    delete window.__onUniAppMessage
  }
}

/**
 * 监听 App 侧 postMessage 消息，按 eventType 分发到对应 handler。
 * @param eventType 监听的事件名称
 * @param handler 收到该 eventType 时触发的处理函数，参数为完整消息体
 * @returns 取消监听的 cleanup 函数
 */
export function onCommunityAppMessage(eventType: string, handler: AppMessageHandler) {
  if (!handlerMap.has(eventType)) {
    handlerMap.set(eventType, new Set())
  }
  handlerMap.get(eventType)!.add(handler)

  subscriberCount++
  if (subscriberCount === 1) {
    startGlobalListeners()
  }

  return () => {
    handlerMap.get(eventType)?.delete(handler)
    if (handlerMap.get(eventType)?.size === 0) {
      handlerMap.delete(eventType)
    }

    subscriberCount--
    if (subscriberCount === 0) {
      stopGlobalListeners()
    }
  }
}
