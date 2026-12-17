import type {
  ValueClawAnalyseTypeValue,
  ValueClawInterpretationLanguage,
  ValueClawInterpretationResult,
  ValueClawInterpretationSession,
  ValueClawMessage
} from '@valulu/api/valueClaw'
import type { MaybeRefOrGetter } from 'vue'
import {
  api_valueClawChat,
  api_valueClawInterpretations,
  ValueClawMessageRole
} from '@valulu/api/valueClaw'
import { MessagePlugin } from 'tdesign-vue-next'
import { toValue } from 'vue'
import { VALUE_CLAW_MESSAGE_ID_PREFIX, VALUE_CLAW_STREAM_DONE_IDLE_MS } from '@/components/ValueClawChat/config'
import { isBubbleErrorMessage, resolveRestBubbleError } from '@/components/ValueClawChat/utils/bubbleError'
import {
  applyAssistantStreamDelta,
  createAssistantBubbleErrorMessage,
  createAssistantStreamSession,
  createUserMessage,
  resetAssistantStreamSession
} from '@/components/ValueClawChat/utils/streamMessage'
import { useAutoRefresh } from '@/hooks/useAutoRefresh'
import { useAppStore } from '@/stores/app'
import { parseI18nString } from '@/utils'
import { CodeType } from '@/utils/alova'
import {
  aiInterpretationTipKey,
  aiInterpretationWsKey
} from './interpretationContext'

/** 与 ValueClawChat 一致：selfHandCode 接口返回整包 */
interface ValueClawSelfHandResponse<T> {
  code: number
  data: T
  msg?: string
}

const INPUT_MAX_LENGTH = 2000
/** 手动刷新：一分钟冷却 */
const START_COOLDOWN_MS = 60_000
/** 自动刷新：每五分钟 */
const AUTO_REFRESH_MS = 5 * 60_000

function hasSession(
  session: ValueClawInterpretationResult['session']
): session is ValueClawInterpretationSession {
  return Boolean(session)
}

function toInterpretationLanguage(locale: string): ValueClawInterpretationLanguage {
  if (locale === 'zh-TW' || locale === 'en-US' || locale === 'vi-VN' || locale === 'zh-CN')
    return locale
  return 'zh-CN'
}

export function useInterpretationSession(options: {
  analyseType: ValueClawAnalyseTypeValue
  vsTokenId: MaybeRefOrGetter<string | number | null | undefined>
  /** 仅数据解读：K 线周期变化时触发刷新 */
  klineBucket?: MaybeRefOrGetter<string | undefined>
}) {
  const appStore = useAppStore()
  const tipApi = inject(aiInterpretationTipKey)!
  const wsApi = inject(aiInterpretationWsKey)!

  const { autoRefresh } = useAutoRefresh(`ai_interpretation_${options.analyseType}`)

  const showTip = computed(() => tipApi.shouldShowTip.value)
  const tipDontShowAgain = tipApi.tipDontShowAgain

  const messages = ref<ValueClawMessage[]>([])
  const composeText = ref('')
  const sessionId = ref<string | null>(null)
  const subscriptionId = ref<string | null>(null)
  const updatedAt = ref<number | null>(null)

  const starting = ref(false)
  const sending = ref(false)
  const waitingInterpretation = ref(false)
  const noData = ref(false)
  const creditExhausted = ref(false)
  const errorMessage = ref<string | null>(null)

  const lastStartAt = ref(0)
  const assistantStreamSession = createAssistantStreamSession()

  const hasAssistantReply = computed(() =>
    messages.value.some(
      msg => msg.role === ValueClawMessageRole.ASSISTANT
        && msg.content.trim().length > 0
        && !isBubbleErrorMessage(msg)
    )
  )

  const canChat = computed(() =>
    Boolean(sessionId.value)
    && hasAssistantReply.value
    && !waitingInterpretation.value
    && !creditExhausted.value
    && !starting.value
  )

  const inputDisabled = computed(() => !canChat.value || sending.value)

  function resetAssistantStreamState() {
    cancelStreamIdleTimer()
    resetAssistantStreamSession(assistantStreamSession)
  }

  /** 只退订本类别当前 subscription，其它解读类别不受影响 */
  function unbindCurrentSubscription() {
    const currentId = subscriptionId.value?.trim()
    if (!currentId)
      return
    wsApi.removeDeltaHandler(currentId)
    wsApi.unsubscribeStream(currentId)
    subscriptionId.value = null
  }

  function clearLocalSession() {
    unbindCurrentSubscription()
    messages.value = []
    composeText.value = ''
    sessionId.value = null
    updatedAt.value = null
    starting.value = false
    sending.value = false
    waitingInterpretation.value = false
    noData.value = false
    creditExhausted.value = false
    errorMessage.value = null
    lastStartAt.value = 0
    resetAssistantStreamState()
  }

  function pushBubbleError(resolved: { messageId: string, content: string }) {
    resetAssistantStreamState()
    messages.value = [
      ...messages.value,
      createAssistantBubbleErrorMessage({
        messageId: resolved.messageId,
        content: resolved.content
      })
    ]
  }

  let streamDoneIdleTimer: ReturnType<typeof setTimeout> | null = null

  function cancelStreamIdleTimer() {
    if (streamDoneIdleTimer === null)
      return
    clearTimeout(streamDoneIdleTimer)
    streamDoneIdleTimer = null
  }

  /** 推送间隔超过阈值视为上一条结束；下一条即使同 messageId 也开新气泡 */
  function bumpStreamIdleDoneTimer() {
    if (streamDoneIdleTimer !== null)
      clearTimeout(streamDoneIdleTimer)
    streamDoneIdleTimer = setTimeout(() => {
      streamDoneIdleTimer = null
      resetAssistantStreamSession(assistantStreamSession)
    }, VALUE_CLAW_STREAM_DONE_IDLE_MS)
  }

  function handleStreamDelta(args: { subscriptionId: string, messageId: string, data: string }) {
    if (args.subscriptionId !== subscriptionId.value)
      return
    waitingInterpretation.value = false
    messages.value = applyAssistantStreamDelta(messages.value, assistantStreamSession, {
      messageId: args.messageId,
      delta: args.data
    })
    bumpStreamIdleDoneTimer()
    updatedAt.value = Date.now()
  }

  function handleWsError(message: string) {
    pushBubbleError({
      messageId: `${VALUE_CLAW_MESSAGE_ID_PREFIX.ERROR_WS}${Date.now()}`,
      content: message
    })
    waitingInterpretation.value = false
  }

  wsApi.setErrorHandler(options.analyseType, handleWsError)

  function bindSubscription(subId: string) {
    const nextId = subId.trim()
    if (!nextId)
      return
    const previousId = subscriptionId.value?.trim()
    if (previousId && previousId !== nextId)
      unbindCurrentSubscription()
    subscriptionId.value = nextId
    wsApi.setDeltaHandler(nextId, handleStreamDelta)
    wsApi.subscribeStream(nextId)
  }

  function openSession(session: ValueClawInterpretationSession) {
    sessionId.value = String(session.id)
    updatedAt.value = session.lastMessageTime || session.createTime || Date.now()
    noData.value = false
    const subId = session.subscriptionId?.trim()
    if (subId)
      bindSubscription(subId)
  }

  async function startInterpretation(args?: { bypassCooldown?: boolean }) {
    const vsTokenId = toValue(options.vsTokenId)
    if (vsTokenId == null || vsTokenId === '')
      return

    const now = Date.now()
    if (
      !args?.bypassCooldown
      && lastStartAt.value
      && now - lastStartAt.value < START_COOLDOWN_MS
      && sessionId.value
    ) {
      if (subscriptionId.value)
        wsApi.subscribeStream(subscriptionId.value)
      return
    }

    if (starting.value)
      return

    starting.value = true
    creditExhausted.value = false
    errorMessage.value = null
    noData.value = false
    waitingInterpretation.value = true
    resetAssistantStreamState()

    try {
      wsApi.connectStream()
      const json = (await api_valueClawInterpretations({
        vsTokenId,
        analyseType: options.analyseType,
        language: toInterpretationLanguage(appStore.locale)
      })) as unknown as ValueClawSelfHandResponse<ValueClawInterpretationResult>

      if (json.code !== CodeType.SUCCESS) {
        waitingInterpretation.value = false
        if (json.code === CodeType.VALUE_CLAW_CHAT_QUOTA_EXHAUSTED) {
          creditExhausted.value = true
          errorMessage.value = $t('token.aiInterpretationCreditExhausted')
          return
        }
        const stateMsg = json.msg ? parseI18nString(json.msg) : undefined
        const resolved = resolveRestBubbleError(json.code, stateMsg)
        if (resolved) {
          pushBubbleError(resolved)
          return
        }
        errorMessage.value = stateMsg || $t('token.aiStreamFailed')
        return
      }

      lastStartAt.value = Date.now()
      const data = json.data

      if (data.noData) {
        noData.value = true
        waitingInterpretation.value = false
        sessionId.value = null
        unbindCurrentSubscription()
        messages.value = []
        return
      }

      if (!hasSession(data.session)) {
        waitingInterpretation.value = false
        errorMessage.value = $t('token.aiStreamFailed')
        return
      }

      openSession(data.session)

      if (data.created) {
        messages.value = []
        waitingInterpretation.value = true
      } else {
        messages.value = Array.isArray(data.messages) ? [...data.messages] : []
        waitingInterpretation.value = !messages.value.some(
          msg => msg.role === ValueClawMessageRole.ASSISTANT
            && msg.content.trim().length > 0
            && !isBubbleErrorMessage(msg)
        )
      }
    } catch (err) {
      console.error(err)
      waitingInterpretation.value = false
      errorMessage.value = $t('token.aiStreamNetworkError')
    } finally {
      starting.value = false
    }
  }

  async function handleSend() {
    if (!canChat.value || !sessionId.value)
      return

    const text = composeText.value.trim()
    if (!text.length)
      return
    if (text.length > INPUT_MAX_LENGTH) {
      composeText.value = text.slice(0, INPUT_MAX_LENGTH)
      return
    }

    if (!wsApi.ensureStreamConnectionBeforeSend())
      return

    composeText.value = ''
    sending.value = true
    let optimisticUserIndex = -1

    try {
      const userMessage = createUserMessage({ content: text })
      messages.value = [...messages.value, userMessage]
      optimisticUserIndex = messages.value.length - 1

      const json = (await api_valueClawChat({
        sessionId: Number(sessionId.value),
        message: text
      })) as unknown as ValueClawSelfHandResponse<{
        sessionId: string
        messageId: string
        subscriptionId: string
      }>

      if (json.code !== CodeType.SUCCESS) {
        resetAssistantStreamState()
        if (json.code === CodeType.VALUE_CLAW_CHAT_QUOTA_EXHAUSTED)
          creditExhausted.value = true
        const stateMsg = json.msg ? parseI18nString(json.msg) : undefined
        const resolved = resolveRestBubbleError(json.code, stateMsg)
        if (resolved)
          pushBubbleError(resolved)
        return
      }

      const pack = json.data
      const nextSub = pack.subscriptionId?.trim()
      const userMessageId = pack.messageId?.trim()

      if (userMessageId && optimisticUserIndex !== -1) {
        const next = [...messages.value]
        next[optimisticUserIndex] = {
          ...next[optimisticUserIndex]!,
          messageId: userMessageId
        }
        messages.value = next
      }

      if (nextSub) {
        resetAssistantStreamState()
        bindSubscription(nextSub)
      }
    } catch (err) {
      console.error(err)
      if (optimisticUserIndex !== -1)
        messages.value = messages.value.filter((_, index) => index !== optimisticUserIndex)
      composeText.value = text
    } finally {
      sending.value = false
    }
  }

  function ensureLoaded() {
    if (tipApi.shouldShowTip.value)
      return true

    const hasLocalState = Boolean(
      sessionId.value
      || starting.value
      || waitingInterpretation.value
      || noData.value
      || messages.value.length
      || errorMessage.value
      || creditExhausted.value
    )
    if (hasLocalState)
      return true

    void startInterpretation({ bypassCooldown: true })
    return true
  }

  function refreshIfStale(opts?: { notifyIfFresh?: boolean }) {
    if (tipApi.shouldShowTip.value)
      return false

    if (Date.now() - lastStartAt.value < START_COOLDOWN_MS && lastStartAt.value > 0) {
      if (opts?.notifyIfFresh)
        MessagePlugin.info($t('token.aiStreamDataIsLatest'))
      return false
    }

    void startInterpretation({ bypassCooldown: true })
    return true
  }

  /** 代币 / 周期变化：仅重置自动刷新计时（开关状态保持缓存）；提示态不拉数，否则强制重新解读 */
  function onExternalContextChange() {
    restartAutoRefreshTimer()
    clearLocalSession()
    if (tipApi.shouldShowTip.value)
      return
    void startInterpretation({ bypassCooldown: true })
  }

  function handleStartFromTip() {
    tipApi.acknowledgeTip()
    void startInterpretation({ bypassCooldown: true })
  }

  let autoRefreshTimer: ReturnType<typeof setInterval> | null = null

  function stopAutoRefreshTimer() {
    if (!autoRefreshTimer)
      return
    clearInterval(autoRefreshTimer)
    autoRefreshTimer = null
  }

  function restartAutoRefreshTimer() {
    stopAutoRefreshTimer()
    if (!autoRefresh.value)
      return
    autoRefreshTimer = setInterval(() => {
      if (tipApi.shouldShowTip.value || starting.value)
        return
      void startInterpretation({ bypassCooldown: true })
    }, AUTO_REFRESH_MS)
  }

  watch(autoRefresh, enabled => {
    if (!enabled) {
      stopAutoRefreshTimer()
      return
    }
    restartAutoRefreshTimer()
  }, { immediate: true })

  watch(
    () => toValue(options.vsTokenId),
    (id, prev) => {
      if (prev === undefined || id === prev)
        return
      onExternalContextChange()
    }
  )

  if (options.klineBucket) {
    watch(
      () => toValue(options.klineBucket),
      (bucket, prev) => {
        if (prev === undefined || bucket === prev)
          return
        onExternalContextChange()
      }
    )
  }

  onUnmounted(() => {
    stopAutoRefreshTimer()
    cancelStreamIdleTimer()
    unbindCurrentSubscription()
    wsApi.removeErrorHandler(options.analyseType)
  })

  return {
    showTip,
    tipDontShowAgain,
    autoRefresh,
    messages,
    composeText,
    sessionId,
    updatedAt,
    starting,
    sending,
    waitingInterpretation,
    noData,
    creditExhausted,
    errorMessage,
    canChat,
    inputDisabled,
    hasAssistantReply,
    INPUT_MAX_LENGTH,
    ensureLoaded,
    refreshIfStale,
    onExternalContextChange,
    handleStartFromTip,
    handleSend,
    startInterpretation
  }
}
