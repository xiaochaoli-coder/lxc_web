import type { ChatAlovaMeta } from '@/utils/chatAlova'
/**
 * 智能客服 customer_v1 HTTP 封装（经 `chatAlova`）。
 *
 * 与 `apps/PC/src/utils/API接口文档(1).md` 附录「前端对接典型流程」对应关系：
 *
 * **1. 打开弹窗（惰性建连：仅 Session Token + 会话列表，不自动选会话）**
 * - 编排见 `layouts/components/AIChatDialog/useCustomerChatSession` 的 `bootstrapChatSession`：只拉 `session_token` 与 `get_conversations`，不自动 `token/create`+`/load`、不自动新建。
 * - 用户从侧栏选中或新建后，再 `POST /token/create`（带 `conversation_id`）得 `conversation_token`，必要时 `POST /load`。
 *
 * **2. 用户发送消息** 见 `useChatStream`：`POST /chat-stream-history`（SSE）；`POST /recommend-questions`
 *
 * **3. 用户管理对话** 见 `useCustomerChatSession`：`POST /create_conversations`、改标题/清空/删除等
 *
 * **4. 用户中断回复** 见 `POST /interrupt`
 */
import chatAlova from '@/utils/chatAlova'

/** POST /token/create 成功的 content */
export interface CustomerSessionTokenContent {
  token: string
  expires_in: number
}

/** POST /token/create 请求体（字段以后端为准，按需扩展） */
export interface CustomerCreateSessionTokenBody {
  session_id: string
  conversation_id?: string
}

/** POST /create_conversations 成功的 content */
export interface CustomerConversationContent {
  conversation_id: string
  title: string
  token: string
}

/** POST /create_conversations 请求体（字段以后端为准，按需扩展） */
export interface CustomerCreateConversationBody {
  token: string
  title?: string
}

/** POST /get_conversations/ 单条（文档按更新时间倒序） */
export interface CustomerConversationListItem {
  conversation_id: string
  session_id: string
  title: string
  created_at: string
  updated_at: string
}

/** POST /get_conversations/ 请求体 */
export interface CustomerGetConversationsBody {
  token: string
}

/** POST /load 请求体 */
export interface CustomerLoadHistoryBody {
  token: string
}

/** POST /load 单条消息 */
export interface CustomerHistoryRecord {
  role: 'user' | 'assistant'
  content: string
  timestamp: string
}

/** POST /recommend-questions 请求体 */
export interface CustomerRecommendQuestionsBody {
  token: string
  user_question: string
}

/** POST /recommend-questions 成功的 content */
export interface CustomerRecommendQuestionsContent {
  user_question?: string
  recommend_questions: string[]
}

/** POST /clear-history 请求体 */
export interface CustomerClearHistoryBody {
  token: string
}

/** DELETE /delete_conversation 请求体 */
export interface CustomerDeleteConversationBody {
  token: string
}

/** PUT /conversations/title 请求体 */
export interface CustomerUpdateConversationTitleBody {
  token: string
  title: string
}

export function api_customerCreateSessionToken(data: CustomerCreateSessionTokenBody) {
  const meta: ChatAlovaMeta = { requireChatUserSession: true }
  return chatAlova.Post<CustomerSessionTokenContent>('/token/create', data, { meta })
}

export function api_customerCreateConversation(data: CustomerCreateConversationBody) {
  return chatAlova.Post<CustomerConversationContent>('/create_conversations', data)
}

export function api_customerGetConversations(data: CustomerGetConversationsBody) {
  return chatAlova.Post<CustomerConversationListItem[]>('/get_conversations/', data)
}

export function api_customerLoadHistory(data: CustomerLoadHistoryBody) {
  return chatAlova.Post<CustomerHistoryRecord[]>('/load', data)
}

export function api_customerRecommendQuestions(data: CustomerRecommendQuestionsBody) {
  return chatAlova.Post<CustomerRecommendQuestionsContent>('/recommend-questions', data)
}

export function api_customerClearHistory(data: CustomerClearHistoryBody) {
  return chatAlova.Post<unknown>('/clear-history', data)
}

export function api_customerDeleteConversation(data: CustomerDeleteConversationBody) {
  return chatAlova.Delete<unknown>('/delete_conversation', data)
}

export function api_customerUpdateConversationTitle(data: CustomerUpdateConversationTitleBody) {
  return chatAlova.Put<unknown>('/conversations/title', data)
}
