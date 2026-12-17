import type { SseEvent } from './parseSse'
import { createSseParser } from './parseSse'

export class SseHttpError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'SseHttpError'
    this.status = status
  }
}

export class SseAbortError extends Error {
  constructor() {
    super('SSE aborted')
    this.name = 'SseAbortError'
  }
}

/** HTTP 200 但 Content-Type 为 application/json（如权限不足 4403） */
export class SseJsonError extends Error {
  code: number
  msg: string
  reqId?: string
  userRole?: string

  constructor(payload: {
    code: number
    msg: string
    reqId?: string
    userRole?: string
  }) {
    super(payload.msg || `Business code ${payload.code}`)
    this.name = 'SseJsonError'
    this.code = payload.code
    this.msg = payload.msg
    this.reqId = payload.reqId
    this.userRole = payload.userRole
  }
}

export interface FetchSseOptions {
  url: string
  headers?: Record<string, string>
  signal?: AbortSignal
  onEvent: (event: SseEvent) => void
}

async function readHttpErrorMessage(response: Response) {
  try {
    const json = await response.json() as { message?: string, msg?: string }
    if (typeof json.message === 'string' && json.message)
      return json.message
    if (typeof json.msg === 'string' && json.msg)
      return json.msg
  } catch {
    // ignore
  }
  return `HTTP ${response.status}`
}

async function readJsonBusinessError(response: Response) {
  const json = await response.json() as {
    code?: unknown
    msg?: unknown
    message?: unknown
    reqId?: unknown
    userRole?: unknown
  }
  const code = typeof json.code === 'number' ? json.code : 0
  const msg = typeof json.msg === 'string'
    ? json.msg
    : typeof json.message === 'string'
      ? json.message
      : 'Request failed'
  return new SseJsonError({
    code,
    msg,
    reqId: typeof json.reqId === 'string' ? json.reqId : undefined,
    userRole: typeof json.userRole === 'string' ? json.userRole : undefined
  })
}

/**
 * 基于 fetch 读取 text/event-stream（支持自定义 Header）。
 * - 正常 EOF 返回
 * - Abort 抛 SseAbortError
 * - HTTP 非 2xx 抛 SseHttpError
 * - 200 + application/json 抛 SseJsonError（勿交给 SSE 解析器）
 */
export async function fetchSse(options: FetchSseOptions) {
  const { url, headers, signal, onEvent } = options

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      Accept: 'text/event-stream',
      ...headers
    },
    signal
  })

  const contentType = response.headers.get('content-type') || ''

  if (contentType.includes('application/json')) {
    throw await readJsonBusinessError(response)
  }

  if (!response.ok)
    throw new SseHttpError(response.status, await readHttpErrorMessage(response))

  if (!contentType.includes('text/event-stream'))
    throw new SseHttpError(response.status, `Unexpected response: ${response.status}`)

  const body = response.body
  if (!body)
    throw new Error('No response body')

  const reader = body.getReader()
  const decoder = new TextDecoder()
  const parser = createSseParser(onEvent)

  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done)
        break
      if (value?.length)
        parser.pushText(decoder.decode(value, { stream: true }))
    }
    parser.end()
  } catch (err) {
    const name = err && typeof err === 'object' && 'name' in err
      ? String((err as { name: unknown }).name)
      : ''
    if (name === 'AbortError' || signal?.aborted)
      throw new SseAbortError()
    throw err
  }
}
