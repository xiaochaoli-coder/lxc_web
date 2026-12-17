import type { CustomerChatSessionResult } from './types'
import type {
  CustomerConversationContent,
  CustomerConversationListItem,
  CustomerHistoryRecord,
  CustomerSessionTokenContent
} from '@/apis/customerChat'
import { useRequest } from 'alova/client'
import { MessagePlugin } from 'tdesign-vue-next'
import {
  api_customerClearHistory,
  api_customerCreateConversation,
  api_customerCreateSessionToken,
  api_customerDeleteConversation,
  api_customerGetConversations,
  api_customerLoadHistory,
  api_customerUpdateConversationTitle
} from '@/apis/customerChat'
import { useUserStore } from '@/stores/user'
import { $t } from '@/utils'
import { AI_CHAT_CONVERSATION_TITLE_MAX } from './config.ts'

interface UseCustomerChatSessionDeps {
  stopStream: () => void
}

function errorName(err: unknown): string | undefined {
  if (typeof err !== 'object' || err === null || !('name' in err))
    return undefined
  const name = (err as { name: unknown }).name
  return typeof name === 'string' ? name : undefined
}

function errorMessage(err: unknown, fallback: string): string {
  if (typeof err !== 'object' || err === null || !('message' in err))
    return fallback
  const message = (err as { message: unknown }).message
  return typeof message === 'string' ? message : fallback
}

type SessionErrorContext
  = | 'bootstrap'
    | 'selectConversation'
    | 'createConversation'
    | 'deleteConversation'
    | 'updateTitle'
    | 'clearHistory'

function sessionErrorMessage(context: SessionErrorContext) {
  const map: Record<SessionErrorContext, string> = {
    bootstrap: $t('aiChatDialog.errorBootstrap'),
    selectConversation: $t('aiChatDialog.errorSelectConversation'),
    createConversation: $t('aiChatDialog.errorCreateConversation'),
    deleteConversation: $t('aiChatDialog.errorDeleteConversation'),
    updateTitle: $t('aiChatDialog.errorUpdateTitle'),
    clearHistory: $t('aiChatDialog.errorClearHistory')
  }
  return map[context]
}

/**
 * 智能客服与后端的「建连」与会话列表编排。
 *
 * 与 `apps/PC/src/utils/API接口文档(1).md` 附录「前端对接典型流程」一致：
 *
 * 1. `POST /token/create` 传入 `session_id`（`VITE_AI_CHAT_SESSION_ID_PREFIX` + `_` + 用户 id），得到 **session_token**（本 composable 缓存于 `sessionTokenCache`）。
 * 2. `POST /get_conversations/` body `token` = Session Token，加载左侧对话列表。
 * 3. 惰性：`bootstrapChatSession` 仅完成 1+2，不自动选中、不自动新建、不自动 `/load`。
 * 4. 用户选中条目：`POST /token/create`（`session_id` + `conversation_id`）得 **conversation_token**，再 `POST /load`。
 * 5. 侧栏「新建对话」：仅 `returnToLanding()`，不请求后端；回到起始页后由用户在起始页输入发送时再 `createNewConversation`（`POST /create_conversations`）。
 *
 * `selectConversation` 对应切换会话；`createNewConversation` **仅**在起始页首条发送前调用。
 * 切换登录用户时清空 session 与列表相关状态。
 */
export function useCustomerChatSession(deps: UseCustomerChatSessionDeps) {
  const userStore = useUserStore()

  const chatSessionId = computed(() => `${import.meta.env.VITE_AI_CHAT_SESSION_ID_PREFIX}_${userStore.userInfo?.id}`)

  const sessionTokenCache = ref<string | null>(null)
  const conversationToken = ref('')
  const conversationList = ref<CustomerConversationListItem[]>([])
  const activeConversationId = ref('')

  watch(chatSessionId, () => {
    sessionTokenCache.value = null
    conversationList.value = []
    activeConversationId.value = ''
    conversationToken.value = ''
  })

  const { data: sessionTokenPayload, send: sendSessionToken } = useRequest(
    () => api_customerCreateSessionToken({ session_id: chatSessionId.value }),
    { immediate: false, initialData: (): CustomerSessionTokenContent | undefined => undefined }
  )

  const { data: conversationsPayload, send: sendGetConversations } = useRequest(
    () => api_customerGetConversations({ token: sessionTokenCache.value ?? '' }),
    { immediate: false, initialData: (): CustomerConversationListItem[] => [] }
  )

  /** 每次 `sendCreateConversation` 前写入，供 useRequest 工厂读取 */
  const createConversationTitleDraft = ref($t('aiChatDialog.defaultConversationTitle'))

  const { data: conversationPayload, send: sendCreateConversation } = useRequest(
    () => api_customerCreateConversation({
      token: sessionTokenCache.value ?? '',
      title: createConversationTitleDraft.value
    }),
    { immediate: false, initialData: (): CustomerConversationContent | undefined => undefined }
  )

  function resolveCreateConversationTitle(fromUserFirstMessage?: string) {
    const defaultTitle = $t('aiChatDialog.defaultConversationTitle')
    if (fromUserFirstMessage === undefined)
      return defaultTitle
    const trimmed = fromUserFirstMessage.trim()
    if (!trimmed)
      return defaultTitle
    if (trimmed.length <= AI_CHAT_CONVERSATION_TITLE_MAX)
      return trimmed
    return trimmed.slice(0, AI_CHAT_CONVERSATION_TITLE_MAX)
  }

  function syncConversationListFromPayload() {
    const raw = conversationsPayload.value
    conversationList.value = Array.isArray(raw) ? [...raw] : []
  }

  const chatInitializing = ref(false)
  const chatReady = computed(() => !!conversationToken.value && !chatInitializing.value)
  const conversationListLoading = ref(false)

  /** 无缓存时签发 Session Token 并写入 `sessionTokenCache` */
  async function ensureSessionTokenCached() {
    if (sessionTokenCache.value)
      return
    await sendSessionToken()
    const token = sessionTokenPayload.value?.token
    if (!token)
      throw new Error('未获取到会话 Token')
    sessionTokenCache.value = token
  }

  /**
   * `POST /create_conversations` 成功后：写入当前对话 Token、刷新左侧列表。
   * 返回 `{ kind: 'empty' }` 供消息区走欢迎态。
   */
  async function applyCreatedConversationAndRefreshList(
    titleForCreate?: string
  ): Promise<CustomerChatSessionResult> {
    createConversationTitleDraft.value = resolveCreateConversationTitle(titleForCreate)
    await sendCreateConversation()
    const created = conversationPayload.value
    const convToken = created?.token
    if (!convToken)
      throw new Error('未获取到对话 Token')
    conversationToken.value = convToken
    activeConversationId.value = created?.conversation_id ?? ''
    await sendGetConversations()
    syncConversationListFromPayload()
    return { kind: 'empty' }
  }

  /** `POST /token/create`（带 conversation_id）+ `POST /load`，返回历史记录结果 */
  async function issueConversationTokenAndLoadHistory(conversationId: string): Promise<CustomerChatSessionResult> {
    const sessionId = chatSessionId.value
    if (!sessionId)
      throw new Error('未登录')
    const pack = await api_customerCreateSessionToken({
      session_id: sessionId,
      conversation_id: conversationId
    }).send() as CustomerSessionTokenContent
    const convToken = pack?.token
    if (!convToken)
      throw new Error('未获取到对话 Token')
    const records = await api_customerLoadHistory({ token: convToken }).send() as CustomerHistoryRecord[]
    conversationToken.value = convToken
    activeConversationId.value = conversationId
    return { kind: 'history', records: Array.isArray(records) ? records : [] }
  }

  async function reportSessionFailure(err: unknown, context: SessionErrorContext): Promise<null> {
    const name = errorName(err)
    if (name === 'AbortError' || (context === 'bootstrap' && name === 'ChatAuthRequiredError'))
      return null
    if (name === 'ChatAuthRequiredError') {
      MessagePlugin.warning({
        content: errorMessage(err, $t('aiChatDialog.loginRequired'))
      }).then()
      return null
    }
    MessagePlugin.error({
      content: errorMessage(err, sessionErrorMessage(context))
    }).then()
    return null
  }

  /**
   * 弹窗首次打开或回到起始页后：清空当前对话态，再拉 Session Token 与对话列表（不自动 `/load`）。
   */
  async function bootstrapChatSession(): Promise<null> {
    conversationToken.value = ''
    activeConversationId.value = ''

    if (!chatSessionId.value) {
      MessagePlugin.warning({ content: $t('aiChatDialog.loginRequired') }).then()
      return null
    }

    conversationListLoading.value = true
    try {
      await ensureSessionTokenCached()
      await sendGetConversations()
      syncConversationListFromPayload()
      return null
    } catch (err) {
      return await reportSessionFailure(err, 'bootstrap')
    } finally {
      conversationListLoading.value = false
    }
  }

  /**
   * 弹窗关闭后再打开：保留当前 `conversationToken` / `activeConversationId` 与消息区内存状态，仅刷新 Session Token 与左侧列表。
   */
  async function resumeChatSession(): Promise<null> {
    if (!chatSessionId.value) {
      MessagePlugin.warning({ content: $t('aiChatDialog.loginRequired') }).then()
      return null
    }

    conversationListLoading.value = true
    try {
      await ensureSessionTokenCached()
      await sendGetConversations()
      syncConversationListFromPayload()
      return null
    } catch (err) {
      return await reportSessionFailure(err, 'bootstrap')
    } finally {
      conversationListLoading.value = false
    }
  }

  async function selectConversation(conversationId: string): Promise<CustomerChatSessionResult | null> {
    if (!chatSessionId.value) {
      MessagePlugin.warning({ content: $t('aiChatDialog.loginRequired') }).then()
      return null
    }
    if (conversationId === activeConversationId.value && conversationToken.value)
      return null

    deps.stopStream()
    chatInitializing.value = true
    try {
      return await issueConversationTokenAndLoadHistory(conversationId)
    } catch (err) {
      return await reportSessionFailure(err, 'selectConversation')
    } finally {
      chatInitializing.value = false
    }
  }

  /** 侧栏「新建对话」：不打接口，清空当前会话态并回起始页。 */
  function returnToLanding() {
    deps.stopStream()
    conversationToken.value = ''
    activeConversationId.value = ''
  }

  /**
   * 起始页首条发送前：`POST /create_conversations`，刷新列表并返回 `{ kind: 'empty' }`。
   * @param firstUserMessage 可选；有则用作新对话标题（截断至 `AI_CHAT_CONVERSATION_TITLE_MAX`），否则用默认标题。
   */
  async function createNewConversation(
    firstUserMessage?: string
  ): Promise<CustomerChatSessionResult | null> {
    if (!chatSessionId.value || !sessionTokenCache.value) {
      MessagePlugin.warning({ content: $t('aiChatDialog.loginRequired') }).then()
      return null
    }

    deps.stopStream()
    chatInitializing.value = true
    try {
      return await applyCreatedConversationAndRefreshList(firstUserMessage)
    } catch (err) {
      return await reportSessionFailure(err, 'createConversation')
    } finally {
      chatInitializing.value = false
    }
  }

  async function resolveConversationTokenForManage(conversationId: string): Promise<string> {
    if (conversationId === activeConversationId.value && conversationToken.value)
      return conversationToken.value
    const sessionId = chatSessionId.value
    if (!sessionId)
      throw new Error('未登录')
    const pack = await api_customerCreateSessionToken({
      session_id: sessionId,
      conversation_id: conversationId
    }).send() as CustomerSessionTokenContent
    const token = pack?.token
    if (!token)
      throw new Error('未获取到对话 Token')
    return token
  }

  async function deleteConversation(conversationId: string): Promise<boolean> {
    const wasActive = conversationId === activeConversationId.value
    if (wasActive)
      deps.stopStream()
    try {
      const token = await resolveConversationTokenForManage(conversationId)
      await api_customerDeleteConversation({ token }).send()
    } catch (err) {
      await reportSessionFailure(err, 'deleteConversation')
      return false
    }
    await sendGetConversations()
    syncConversationListFromPayload()
    if (wasActive) {
      activeConversationId.value = ''
      conversationToken.value = ''
    }
    return true
  }

  async function updateConversationTitle(conversationId: string, title: string): Promise<boolean> {
    try {
      const token = await resolveConversationTokenForManage(conversationId)
      await api_customerUpdateConversationTitle({ token, title }).send()
    } catch (err) {
      await reportSessionFailure(err, 'updateTitle')
      return false
    }
    await sendGetConversations()
    syncConversationListFromPayload()
    return true
  }

  async function clearActiveConversationHistory(): Promise<boolean> {
    if (!conversationToken.value) {
      MessagePlugin.warning({ content: $t('aiChatDialog.selectConversationFirst') }).then()
      return false
    }
    try {
      await api_customerClearHistory({ token: conversationToken.value }).send()
      return true
    } catch (err) {
      await reportSessionFailure(err, 'clearHistory')
      return false
    }
  }

  return {
    chatSessionId,
    sessionTokenCache,
    conversationList,
    activeConversationId,
    conversationToken,
    chatInitializing,
    chatReady,
    conversationListLoading,
    bootstrapChatSession,
    resumeChatSession,
    selectConversation,
    returnToLanding,
    createNewConversation,
    deleteConversation,
    updateConversationTitle,
    clearActiveConversationHistory
  }
}
