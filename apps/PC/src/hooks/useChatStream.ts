import { shallowRef } from 'vue'
import { AI_CHAT_SSE_CONFIG } from '@/layouts/components/AIChatDialog/config'
import { createCustomerChatSseLineParser } from '@/utils/customerChatSseParse'

export type ChatStreamStatus = 'idle' | 'streaming' | 'done' | 'error'

export type ChatStreamResult
  = | { ok: true }
    | { ok: false, aborted: true }
    | { ok: false, aborted?: false }

export function useChatStream() {
  const status = shallowRef<ChatStreamStatus>('idle')
  const error = shallowRef<string | null>(null)

  let abortController: AbortController | null = null

  function stop() {
    abortController?.abort()
    if (status.value === 'streaming')
      status.value = 'done'
  }

  /**
   * @param conversationToken 对话级 Token（见智能客服 API：Conversation Token）
   * @param userQuestion 用户问题
   * @param onTextDelta 文本增量（SSE `event: message`，JSON 字段 `data`）
   * @param onStreamUiDone 流式 UI 收尾（如去掉 typing）
   * @param onNote 可选：`event: note` 过程提示（默认不写入回答气泡）
   */
  async function stream(
    conversationToken: string,
    userQuestion: string,
    onTextDelta: (chunk: string) => void,
    onStreamUiDone?: () => void,
    onNote?: (text: string) => void
  ): Promise<ChatStreamResult> {
    stop()

    abortController = new AbortController()
    const { signal } = abortController
    status.value = 'streaming'
    error.value = null

    const parser = createCustomerChatSseLineParser(AI_CHAT_SSE_CONFIG, {
      onTextDelta,
      onNote,
      onDoneSignal: () => {}
    })

    try {
      const response = await fetch(`${import.meta.env.VITE_CHAT_BASE_URL}/chat-stream-history`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json;charset=UTF-8' },
        body: JSON.stringify({
          token: conversationToken,
          user_question: userQuestion
        }),
        signal
      })

      if (!response.ok)
        throw new Error(`HTTP ${response.status}`)

      const body = response.body
      if (!body)
        throw new Error('No response body')

      const reader = body.getReader()
      const decoder = new TextDecoder()

      while (true) {
        const { done, value } = await reader.read()
        if (done)
          break
        if (value?.length)
          parser.pushText(decoder.decode(value, { stream: true }))
      }
      parser.flush()

      status.value = 'done'
      onStreamUiDone?.()
      return { ok: true }
    } catch (err: unknown) {
      const name = err && typeof err === 'object' && 'name' in err
        ? String((err as { name: unknown }).name)
        : ''
      if (name === 'AbortError') {
        status.value = 'done'
        return { ok: false, aborted: true }
      }
      const message = err instanceof Error ? err.message : 'Stream error'
      error.value = message
      status.value = 'error'
      return { ok: false }
    }
  }

  return { status, error, stream, stop }
}
