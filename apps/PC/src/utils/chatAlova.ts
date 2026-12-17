import type { Method } from 'alova'
import { createAlova } from 'alova'
import adapterFetch from 'alova/fetch'
import VueHook from 'alova/vue'
import { MessagePlugin } from 'tdesign-vue-next'
import { useUserStore } from '@/stores/user'

/** 智能客服 JSON 响应：通用信封 */
export interface ChatApiStatusEnvelope {
  type: 'status'
  status: number
  message?: string
  content: unknown
}

export interface ChatApiErrorEnvelope {
  type: 'error'
  status: number
  message: string
}

/** 部分接口（如 interrupt）使用 code + message + content */
export interface ChatApiCodeEnvelope {
  code: number
  message?: string
  content?: unknown
}

/** 未登录却触发了需用户会话的客服请求；在 `beforeRequest` 中抛出，不发起 HTTP */
export class ChatAuthRequiredError extends Error {
  override name = 'ChatAuthRequiredError'
  constructor(message = '请先登录后再使用智能助手') {
    super(message)
  }
}

/**
 * 仅 **chatAlova** 实例使用的请求 `meta` 形状。
 *
 * 勿用 `declare module 'alova'` 合并进全局 `AlovaCustomTypes`，否则会收窄全项目 `Method.meta`，
 * 影响主站 `apps/PC/src/utils/alova.ts` 等对 `meta.auth` 等字段的类型推断。
 */
export interface ChatAlovaMeta {
  /** 不解析业务信封，直接返回解析后的 JSON */
  rawResponse?: boolean
  /** 按二进制处理（如下载） */
  isDownload?: boolean
  /** 返回原生 Response，供 SSE / 流式读取 body */
  streamResponse?: boolean
  /**
   * 为 true 时在 `beforeRequest` 校验已登录（`userInfo.id`），未登录则抛出 `ChatAuthRequiredError`，不发起请求。
   * 用于 `POST /token/create`（首签 session_token）等。
   */
  requireChatUserSession?: boolean
}

function readChatMeta(method: Method): ChatAlovaMeta {
  return (method.meta ?? {}) as ChatAlovaMeta
}

function assertChatUserSessionBeforeRequest(method: Method) {
  if (!readChatMeta(method).requireChatUserSession)
    return
  const userStore = useUserStore()
  const sessionId = userStore.userInfo?.id
  if (!sessionId)
    throw new ChatAuthRequiredError()
}

async function parseJsonSafe(response: Response): Promise<unknown> {
  const text = await response.text()
  if (!text.trim()) return null
  try {
    return JSON.parse(text) as unknown
  } catch {
    throw new Error('Invalid JSON response')
  }
}

function normalizeChatJsonBody(json: unknown): unknown {
  if (!json || typeof json !== 'object') {
    return json
  }
  const body = json as Record<string, unknown>

  if (body.type === 'error') {
    const message = typeof body.message === 'string' ? body.message : 'Unknown error'
    throw new Error(message)
  }

  if (body.type === 'status') {
    if (body.status === 200) {
      return 'content' in body ? body.content : json
    }
    const message = typeof body.message === 'string' ? body.message : `Request failed with status ${String(body.status)}`
    throw new Error(message)
  }

  if (typeof body.code === 'number') {
    if (body.code === 200) {
      return 'content' in body ? body.content : json
    }
    const message = typeof body.message === 'string' ? body.message : `Request failed with code ${body.code}`
    throw new Error(message)
  }

  return json
}

const chatAlova = createAlova({
  baseURL: import.meta.env.VITE_CHAT_BASE_URL,
  requestAdapter: adapterFetch(),
  statesHook: VueHook,
  cacheFor: null,
  beforeRequest(method) {
    assertChatUserSessionBeforeRequest(method)
  },
  responded: {
    onSuccess: async (response, method) => {
      const meta = readChatMeta(method)

      if (response.status === 429) {
        const message = '请求过于频繁，请稍后再试'
        MessagePlugin.warning({ content: message }).then()
        throw new Error(message)
      }

      if (!response.ok) {
        const message = `Network Error! Code: ${response.status}`
        MessagePlugin.error({ content: message }).then()
        throw new Error(message)
      }

      if (meta.isDownload)
        return await response.blob()

      if (meta.streamResponse)
        return response

      const json = await parseJsonSafe(response)

      if (meta.rawResponse)
        return json

      return normalizeChatJsonBody(json)
    },
    onError: error => {
      if (error.name === 'AbortError' || error.name === 'ChatAuthRequiredError')
        return Promise.reject(error)
      MessagePlugin.error({ content: '网络异常，请稍后重试' }).then()
      return Promise.reject(error)
    }
  }
})

export default chatAlova
