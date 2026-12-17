/**
 * 智能客服对话区（消息列表 + 输入 + 发送）的状态与副作用。
 * 消息仅来自 `/load` 与流式回复；会话就绪后拉推荐；流式结束后再拉推荐并做输入门禁。
 */
import type { ChatMessage, CustomerChatSessionResult } from './types'
import type { CustomerHistoryRecord } from '@/apis/customerChat'
import type { ChatStreamResult, ChatStreamStatus } from '@/hooks/useChatStream.ts'
import { MessagePlugin } from 'tdesign-vue-next'
import { api_customerRecommendQuestions } from '@/apis/customerChat'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'
import {
  AI_CHAT_RECOMMEND_AUTO_SCROLL_SUPPRESS_PX,
  AI_CHAT_USER_QUESTION_MAX_LENGTH
} from './config.ts'

interface UseChatPanelDeps {
  messagesContainerRef: Ref<HTMLDivElement | null>
  conversationToken: Ref<string>
  chatReady: Ref<boolean>
  chatInitializing: Ref<boolean>
  stream: (
    conversationToken: string,
    userQuestion: string,
    onTextDelta: (chunk: string) => void,
    onStreamUiDone?: () => void,
    onNote?: (text: string) => void
  ) => Promise<ChatStreamResult>
  streamStatus: Ref<ChatStreamStatus>
}

function formatTimeFromTimestamp(iso: string, formatTime: (d: Date) => string) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime()))
    return ''
  return formatTime(date)
}

function clampUserQuestion(text: string) {
  const max = AI_CHAT_USER_QUESTION_MAX_LENGTH
  if (text.length <= max)
    return text
  return text.slice(0, max)
}

export function useChatPanel(deps: UseChatPanelDeps) {
  const appStore = useAppStore()
  const inputText = ref('')

  function formatTime(date: Date) {
    return date.toLocaleTimeString(String(appStore.locale), { hour: '2-digit', minute: '2-digit' })
  }

  const messages = ref<ChatMessage[]>([])
  let nextId = 1

  const recommendedQuestions = ref<string[]>([])
  /** 流式结束后的推荐请求期间：锁定输入与发送 */
  const recommendPending = ref(false)
  /** 任意推荐请求在途（含首次打开），用于骨架屏 */
  const recommendFetchCount = ref(0)
  const recommendLoading = computed(() => recommendFetchCount.value > 0)
  /** 递增以丢弃过期的推荐请求结果（与会话切换、发送消息竞态） */
  const recommendSyncToken = ref(0)

  const chatInputDisabled = computed(
    () =>
      !deps.chatReady.value
      || deps.chatInitializing.value
      || deps.streamStatus.value === 'streaming'
      || recommendPending.value
  )

  /**
   * 尚无任意 bot 气泡时（如新会话空列表），在消息区底部展示接口推荐；
   * 一旦有 bot，由 `showRecommendRow` 锚定最后一个 bot。
   */
  const showStandaloneApiRecommendations = computed(() => {
    const hasNoBot = !messages.value.some(row => row.role === 'bot')
    if (!hasNoBot)
      return false
    return recommendLoading.value || recommendedQuestions.value.length > 0
  })

  function bumpRecommendSyncToken() {
    recommendSyncToken.value++
  }

  function clearRoundRecommendations() {
    recommendedQuestions.value = []
  }

  function resetMessagesEmpty() {
    clearRoundRecommendations()
    messages.value = []
    nextId = 1
  }

  function applyHistoryRecords(records: CustomerHistoryRecord[]) {
    clearRoundRecommendations()
    if (!records.length) {
      resetMessagesEmpty()
      return
    }
    const mapped: ChatMessage[] = records.map((row, index) => ({
      id: index + 1,
      role: row.role === 'assistant' ? 'bot' : 'user',
      content: row.content,
      time: formatTimeFromTimestamp(row.timestamp, formatTime)
    }))
    messages.value = mapped
    nextId = mapped.length ? Math.max(...mapped.map(m => m.id)) + 1 : 1
  }

  function deriveUserQuestionForRecommend(): string {
    for (let index = messages.value.length - 1; index >= 0; index--) {
      const row = messages.value[index]
      if (row.role === 'user' && row.content.trim())
        return row.content.trim()
    }
    return $t('aiChatDialog.openRecommendSeedQuestion')
  }

  /** 未发起请求时 `false`（无骨架、无 `recommendLoading` 监听滚动）；已 `recommendFetchCount++` 后恒为 `true` */
  async function requestRecommendQuestions(
    userQuestion: string,
    options: { gate: boolean }
  ): Promise<boolean> {
    const syncSnap = recommendSyncToken.value
    if (!deps.conversationToken.value || !deps.chatReady.value)
      return false
    recommendFetchCount.value++
    if (options.gate)
      recommendPending.value = true
    try {
      const pack = await api_customerRecommendQuestions({
        token: deps.conversationToken.value,
        user_question: clampUserQuestion(userQuestion)
      }).send()
      if (recommendSyncToken.value !== syncSnap)
        return true
      const list = pack?.recommend_questions
      recommendedQuestions.value = Array.isArray(list) ? [...list] : []
      return true
    } catch (err) {
      if (recommendSyncToken.value !== syncSnap)
        return true
      console.error(err)
      if (options.gate)
        MessagePlugin.error({ content: $t('aiChatDialog.recommendFetchFailed') }).then()
      recommendedQuestions.value = []
      return true
    } finally {
      recommendFetchCount.value--
      if (options.gate)
        recommendPending.value = false
    }
  }

  function applySessionResult(result: CustomerChatSessionResult | null) {
    if (!result)
      return
    bumpRecommendSyncToken()
    if (result.kind === 'history')
      applyHistoryRecords(result.records)
    else
      resetMessagesEmpty()
    void (async () => {
      const recommendStarted = await requestRecommendQuestions(
        deriveUserQuestionForRecommend(),
        { gate: false }
      )
      if (!recommendStarted)
        await scrollMessagesAreaToBottomReliable()
    })()
  }

  watch(
    inputText,
    value => {
      if (value.length > AI_CHAT_USER_QUESTION_MAX_LENGTH)
        inputText.value = value.slice(0, AI_CHAT_USER_QUESTION_MAX_LENGTH)
    }
  )

  async function scrollToBottom() {
    await nextTick()
    const el = deps.messagesContainerRef.value
    if (el)
      el.scrollTop = el.scrollHeight
  }

  function isMessagesAreaAwayFromBottom(el: HTMLDivElement) {
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight
    return distanceFromBottom > AI_CHAT_RECOMMEND_AUTO_SCROLL_SUPPRESS_PX
  }

  async function waitRecommendLayoutPaintFrames() {
    await nextTick()
    await nextTick()
    await new Promise<void>(resolve => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => resolve())
      })
    })
  }

  const HISTORY_SCROLL_BOTTOM_GAP_PX = 2
  const HISTORY_SCROLL_SETTLE_MAX_FRAMES = 30

  async function settleScrollElementToBottom(el: HTMLDivElement) {
    for (let frame = 0; frame < HISTORY_SCROLL_SETTLE_MAX_FRAMES; frame++) {
      el.scrollTop = el.scrollHeight
      const gap = el.scrollHeight - el.scrollTop - el.clientHeight
      if (gap <= HISTORY_SCROLL_BOTTOM_GAP_PX)
        break
      await new Promise<void>(resolve => {
        requestAnimationFrame(() => resolve())
      })
    }
  }

  async function resolveMessagesScrollElement(): Promise<HTMLDivElement | null> {
    await waitRecommendLayoutPaintFrames()
    let el = deps.messagesContainerRef.value
    if (!el) {
      await nextTick()
      el = deps.messagesContainerRef.value
    }
    return el
  }

  /**
   * 无推荐请求时的回退：仅历史/空会话贴底（多帧收敛，兼容 `msg` 进入动画）。
   */
  async function scrollMessagesAreaToBottomReliable() {
    const el = await resolveMessagesScrollElement()
    if (!el)
      return
    await settleScrollElementToBottom(el)
  }

  /**
   * 推荐请求已发起、`recommendLoading` 为 true 且骨架已参与布局后：滚到底以露出骨架区域。
   * 切换会话后的主滚动时机见 `watch(recommendLoading)`。
   */
  async function scrollRecommendLayoutToBottomAlways() {
    const el = await resolveMessagesScrollElement()
    if (!el)
      return
    await settleScrollElementToBottom(el)
  }

  /**
   * 推荐结果替换骨架后：若用户已向上滚动超过阈值（正在看历史），不打扰阅读。
   */
  async function scrollRecommendLayoutToBottomIfStillPinned() {
    await waitRecommendLayoutPaintFrames()
    const el = deps.messagesContainerRef.value
    if (!el)
      return
    if (isMessagesAreaAwayFromBottom(el))
      return
    el.scrollTop = el.scrollHeight
  }

  /**
   * 必须用 `flush: 'post'`：默认 `pre` 会在子组件把推荐骨架写进 DOM **之前** 执行，
   * 此时 `scrollHeight` 不含骨架高度，贴底会误判已到底；接口返回后 `loading` 变 false
   * 的那次滚动才落在更新后的布局上，表现为「只有加载完才生效」。
   * 改为在 `recommendFetchCount` 上升（含 1→2 重叠在途）后 post 贴底，与骨架实际占位对齐。
   */
  watch(
    recommendFetchCount,
    async (count, prevCount) => {
      if (count > prevCount)
        await scrollRecommendLayoutToBottomAlways()
      else if (prevCount > 0 && count === 0)
        await scrollRecommendLayoutToBottomIfStillPinned()
    },
    { flush: 'post' }
  )

  /**
   * 服务端 `/load` 等异步回填会整体替换 `messages`；子组件上报滚动根节点可能略晚于本次替换，
   * 同时 watch `messages` 与 `messagesContainerRef`，在 post flush 后贴底。
   */
  watch(
    [messages, deps.messagesContainerRef],
    () => {
      void scrollMessagesAreaToBottomReliable()
    },
    { flush: 'post' }
  )

  function showRecommendRow(msg: ChatMessage) {
    if (msg.role !== 'bot' || msg.streaming)
      return false
    if (!recommendLoading.value && !recommendedQuestions.value.length)
      return false
    for (let index = messages.value.length - 1; index >= 0; index--) {
      const row = messages.value[index]
      if (row.role === 'bot')
        return row.id === msg.id
    }
    return false
  }

  /** 点击推荐问题：直接走发送流程（与输入框发送同门禁） */
  function sendRecommendQuestion(text: string) {
    const trimmed = text.trim()
    if (!trimmed || chatInputDisabled.value)
      return
    void sendMessage(trimmed)
  }

  async function sendMessage(content: string) {
    const text = clampUserQuestion(content.trim())
    if (!text || deps.streamStatus.value === 'streaming' || !deps.chatReady.value)
      return

    clearRoundRecommendations()
    bumpRecommendSyncToken()
    const syncSnap = recommendSyncToken.value

    messages.value.push({ id: nextId++, role: 'user', content: text, time: formatTime(new Date()) })
    inputText.value = ''
    await scrollToBottom()

    const botMsg = reactive<ChatMessage>({
      id: nextId++,
      role: 'bot',
      content: '',
      streaming: true,
      streamNote: $t('aiChatDialog.streamPendingNote')
    })
    messages.value.push(botMsg)
    await scrollToBottom()

    const streamResult = await deps.stream(
      deps.conversationToken.value,
      text,
      async chunk => {
        botMsg.streamNote = undefined
        botMsg.content += chunk
        await scrollToBottom()
      },
      undefined,
      noteText => {
        if (botMsg.content.length)
          return
        const trimmed = noteText.trim()
        if (!trimmed)
          return
        botMsg.streamNote = trimmed
      }
    )

    botMsg.streaming = false
    botMsg.streamNote = undefined
    botMsg.time = formatTime(new Date())

    if (!streamResult.ok) {
      if ('aborted' in streamResult && streamResult.aborted) {
        if (!botMsg.content.trim()) {
          const index = messages.value.indexOf(botMsg)
          if (index !== -1)
            messages.value.splice(index, 1)
        }
        return
      }
      botMsg.content = botMsg.content || $t('aiChatDialog.streamRequestFailed')
      return
    }

    if (recommendSyncToken.value !== syncSnap)
      return
    await requestRecommendQuestions(text, { gate: true })
  }

  function handleSend() {
    void sendMessage(inputText.value)
  }

  function handleKeydown(event: KeyboardEvent) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      handleSend()
    }
  }

  return {
    inputText,
    messages,
    recommendedQuestions,
    recommendPending,
    recommendLoading,
    showStandaloneApiRecommendations,
    showRecommendRow,
    chatInputDisabled,
    sendRecommendQuestion,
    sendMessage,
    handleSend,
    handleKeydown,
    scrollToBottom,
    /** 多帧收敛贴底；弹窗 `v-if` 重挂载后须用此避免先露顶再跳底 */
    scrollMessagesAreaToBottomReliable,
    applySessionResult,
    applyHistoryRecords,
    resetMessagesEmpty
  }
}
