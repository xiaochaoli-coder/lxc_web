import type { ValueClawMessage } from '@valulu/api/valueClaw'
import { ValueClawMessageRole } from '@valulu/api/valueClaw'
import { createUuid } from '@/utils/uuid'

const VALUE_CLAW_MESSAGE_CHANNEL_HTTP = 'HTTP'

function trimMessageId(messageId: string): string {
  return messageId.trim()
}

function appendStreamDelta(currentContent: string, delta: string): string {
  if (!delta.length)
    return currentContent
  return `${currentContent ?? ''}${delta}`
}

/** 当前 subscription 内正在追加的助手气泡（按本地 id 定位，避免同 messageId 多气泡合并） */
export interface AssistantStreamSession {
  serverMessageId: string | null
  localMessageId: string | null
}

export function createAssistantStreamSession(): AssistantStreamSession {
  return {
    serverMessageId: null,
    localMessageId: null
  }
}

export function resetAssistantStreamSession(session: AssistantStreamSession) {
  session.serverMessageId = null
  session.localMessageId = null
}

/** 新建一条用户消息（乐观插入）；`messageId` 在 chat 响应后补全 */
export function createUserMessage(args: {
  content: string
  messageId?: string
}): ValueClawMessage {
  return {
    id: createUuid(),
    role: ValueClawMessageRole.USER,
    content: args.content,
    messageId: args.messageId ? trimMessageId(args.messageId) : '',
    channel: VALUE_CLAW_MESSAGE_CHANNEL_HTTP,
    createTime: Date.now()
  }
}

/** 新建一条助手流式消息（首包） */
export function createAssistantStreamMessage(args: {
  messageId: string
  content: string
  createTime?: number
}): ValueClawMessage {
  return {
    id: createUuid(),
    role: ValueClawMessageRole.ASSISTANT,
    messageId: trimMessageId(args.messageId),
    content: args.content,
    channel: VALUE_CLAW_MESSAGE_CHANNEL_HTTP,
    createTime: args.createTime ?? Date.now()
  }
}

/** 流式 delta：messageId 变更或 session 已 idle 重置时开新气泡，否则追加到当前气泡 */
export function applyAssistantStreamDelta(
  messages: ValueClawMessage[],
  session: AssistantStreamSession,
  args: { messageId: string, delta: string }
): ValueClawMessage[] {
  const messageId = trimMessageId(args.messageId)
  if (!messageId.length)
    return messages

  const needsNewBubble
    = session.serverMessageId !== messageId
      || !session.localMessageId

  if (needsNewBubble) {
    const created = createAssistantStreamMessage({ messageId, content: args.delta })
    session.serverMessageId = messageId
    session.localMessageId = created.id
    return [...messages, created]
  }

  if (!args.delta.length)
    return messages

  const index = messages.findIndex(row => row.id === session.localMessageId)
  if (index === -1) {
    const created = createAssistantStreamMessage({ messageId, content: args.delta })
    session.serverMessageId = messageId
    session.localMessageId = created.id
    return [...messages, created]
  }

  const current = messages[index]!
  if (current.role !== ValueClawMessageRole.ASSISTANT)
    return messages

  const next = [...messages]
  next[index] = {
    ...current,
    content: appendStreamDelta(current.content, args.delta)
  }
  return next
}

/** 本地助手错误气泡（bubbleError 配置命中时插入） */
export function createAssistantBubbleErrorMessage(args: {
  messageId: string
  content: string
}): ValueClawMessage {
  return {
    id: createUuid(),
    role: ValueClawMessageRole.ASSISTANT,
    messageId: args.messageId,
    content: args.content,
    channel: VALUE_CLAW_MESSAGE_CHANNEL_HTTP,
    createTime: Date.now()
  }
}
