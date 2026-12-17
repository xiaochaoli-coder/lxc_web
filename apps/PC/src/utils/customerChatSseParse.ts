import type { AI_CHAT_SSE_CONFIG } from '@/layouts/components/AIChatDialog/config'

type SseConfig = typeof AI_CHAT_SSE_CONFIG

interface MutableSseEvent {
  id?: string
  eventName: string
  dataLines: string[]
}

function stripCarriageReturn(line: string) {
  return line.replace(/\r$/, '')
}

function emptyEvent(): MutableSseEvent {
  return { eventName: 'message', dataLines: [] }
}

function parseJsonObject(dataRaw: string): Record<string, unknown> {
  try {
    return JSON.parse(dataRaw) as Record<string, unknown>
  } catch {
    throw new Error('Invalid SSE JSON payload')
  }
}

function readPayloadString(json: Record<string, unknown>, key: string): string {
  const value = json[key]
  return typeof value === 'string' ? value : ''
}

function flushSseEvent(
  fields: MutableSseEvent,
  cfg: SseConfig,
  handlers: {
    onTextDelta: (chunk: string) => void
    onNote?: (text: string) => void
    onDoneSignal: () => void
  }
) {
  if (!fields.dataLines.length)
    return
  const dataRaw = fields.dataLines.join('\n')
  const eventName = fields.eventName.trim() || cfg.events.message
  const payloadKey = cfg.dataKeys.messagePayload

  if (eventName === cfg.events.note) {
    const json = parseJsonObject(dataRaw)
    const text = readPayloadString(json, payloadKey)
    if (text.length)
      handlers.onNote?.(text)
    return
  }

  if (eventName === cfg.events.message) {
    const json = parseJsonObject(dataRaw)
    const text = readPayloadString(json, payloadKey)
    handlers.onTextDelta(text)
    return
  }

  if (eventName === cfg.events.done) {
    handlers.onDoneSignal()
    return
  }

  if (eventName === cfg.events.error) {
    const json = parseJsonObject(dataRaw)
    const fromMessage = json[cfg.dataKeys.errorMessage]
    const fromPayload = readPayloadString(json, payloadKey)
    const message = typeof fromMessage === 'string' && fromMessage.length
      ? fromMessage
      : (fromPayload || 'Stream error')
    throw new Error(message)
  }
}

export interface CustomerChatSseHandlers {
  onTextDelta: (chunk: string) => void
  onNote?: (text: string) => void
  onDoneSignal: () => void
}

/**
 * 将 SSE 字节流按事件块解析；`id:` 可选；空行分隔事件。
 */
export function createCustomerChatSseLineParser(cfg: SseConfig, handlers: CustomerChatSseHandlers) {
  let carry = ''
  let current = emptyEvent()

  function consumeLine(rawLine: string) {
    const line = stripCarriageReturn(rawLine)
    if (line === '') {
      try {
        flushSseEvent(current, cfg, handlers)
      } finally {
        current = emptyEvent()
      }
      return
    }
    if (line.startsWith(':'))
      return
    if (line.startsWith('id:'))
      current.id = line.slice(3).trimStart()
    else if (line.startsWith('event:'))
      current.eventName = line.slice(6).trimStart()
    else if (line.startsWith('data:'))
      current.dataLines.push(line.slice(5).trimStart())
  }

  return {
    pushText(chunk: string) {
      carry += chunk
      const parts = carry.split('\n')
      carry = parts.pop() ?? ''
      for (const part of parts)
        consumeLine(part)
    },
    /** 流正常关闭时冲刷末尾未以空行结束的内容 */
    flush() {
      if (carry.length) {
        consumeLine(carry)
        carry = ''
      }
      try {
        flushSseEvent(current, cfg, handlers)
      } finally {
        current = emptyEvent()
      }
    }
  }
}
