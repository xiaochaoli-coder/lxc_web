export interface SseEvent {
  /** 默认 message；comment 不会进入此回调 */
  event: string
  data: string
  id?: string
}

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

/**
 * 将 SSE 字节流按空行分事件解析；忽略 `:` comment（含 :connected / :ping）。
 * 支持一个事件跨多个网络包。
 */
export function createSseParser(onEvent: (event: SseEvent) => void) {
  let carry = ''
  let current = emptyEvent()

  function flush() {
    if (!current.dataLines.length) {
      current = emptyEvent()
      return
    }
    onEvent({
      event: current.eventName.trim() || 'message',
      data: current.dataLines.join('\n'),
      id: current.id
    })
    current = emptyEvent()
  }

  function consumeLine(rawLine: string) {
    const line = stripCarriageReturn(rawLine)
    if (line === '') {
      flush()
      return
    }
    // SSE comment：保持连接用，不得当作正文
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
    end() {
      if (carry.length) {
        consumeLine(carry)
        carry = ''
      }
      flush()
    }
  }
}
