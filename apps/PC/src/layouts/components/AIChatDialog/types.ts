/**
 * AIChatDialog 域内共享类型。
 * 描述单条聊天消息结构及浮窗八向 resize 方向，供 `index.vue` 与各 composable 共用。
 */
import type { CustomerHistoryRecord } from '@/apis/customerChat'

/** 建连 / 切换会话后，对消息区如何初始化的指令 */
export type CustomerChatSessionResult
  = | { kind: 'history', records: CustomerHistoryRecord[] }
    | { kind: 'empty' }

export interface ChatMessage {
  id: number
  role: 'bot' | 'user'
  content: string
  time?: string
  streaming?: boolean
  /** 流式阶段：`event: note` 过程文案；首个 `message` 到达后清除 */
  streamNote?: string
}

export type ResizeDir = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw'
