import type { ValueClawChatResult, ValueClawMessage } from '@valulu/api/valueClaw'
import type { Dayjs } from 'dayjs'
import type { Mode, ValueClawChatMessage, ValueClawSessionResult } from '../types'
import type { ValueClawWsServerErrorInfo } from '../valueClawChatStreamWs'
import { api_valueClawChat, api_valueClawCreateSession } from '@valulu/api/valueClaw'
import dayjs from 'dayjs'
import { useWotToast } from '@/hooks/useWotMessage'
import { $t } from '@/utils'
import { VALUE_CLAW_CHAT_INPUT_MAX_LENGTH } from '../chatConfig'
import { VALUE_CLAW_STREAM_DONE_IDLE_MS } from '../config'
import {
  createValueClawChatWebSocketBridge,
  formatValueClawWsServerErrorForToast
} from '../valueClawChatStreamWs'

function mapRoleToUi(role: unknown): 'user' | 'bot' {
  if (role === 2 || role === 'assistant' || role === 'bot')
    return 'bot'
  return 'user'
}

function parseMessageTimeSource(value: unknown): Dayjs | null {
  if (value === undefined || value === null)
    return null
  if (typeof value === 'number' && Number.isFinite(value)) {
    const ms = value < 1e12 ? value * 1000 : value
    const time = dayjs(ms)
    return time.isValid() ? time : null
  }
  if (typeof value === 'string') {
    const trimmed = value.trim()
    if (!trimmed)
      return null
    if (/^\d+$/.test(trimmed)) {
      const n = Number(trimmed)
      if (!Number.isFinite(n))
        return null
      const ms = n < 1e12 ? n * 1000 : n
      const time = dayjs(ms)
      return time.isValid() ? time : null
    }
    const time = dayjs(trimmed)
    return time.isValid() ? time : null
  }
  return null
}

function formatDisplayTime(source: unknown): string {
  const time = parseMessageTimeSource(source)
  if (!time)
    return ''
  return time.format('HH:mm')
}

function pickMessageTimeSource(row: ValueClawMessage): unknown {
  const record = row as ValueClawMessage & Record<string, unknown>
  return record.createTime ?? record.createdAt ?? record.create_time ?? record.created_at
}

function normalizeMessageChannel(raw: unknown): ValueClawChatMessage['channel'] | undefined {
  if (raw === 'TG_POOL')
    return 'TG_POOL'
  if (raw === 'HTTP')
    return 'HTTP'
  return undefined
}

function pickSubscriptionId(pack: ValueClawChatResult): string {
  const extra = pack as ValueClawChatResult & Record<string, unknown>
  return String(
    extra.subscriptionId ?? extra.subscription_id ?? ''
  ).trim()
}

interface Deps {
  activeSessionId: Ref<number | null>
  messagesLoading: Ref<boolean>
  onAfterNewSession: (sessionId: number) => void
  onAssistantStreamMessage?: () => void
}

export function useValueClawChatPanel(deps: Deps) {
  const toast = useWotToast()
  const inputText = ref('')
  const landingInputText = ref('')
  const messages = ref<ValueClawChatMessage[]>([])
  let nextId = 1

  const streamStatus = ref<'idle' | 'streaming' | 'done' | 'error'>('idle')

  let streamConsumeGen = 0

  let desiredSubscriptionId: string | null = null
  let acceptedSubscriptionId: string | null = null

  let streamDoneIdleTimer: ReturnType<typeof setTimeout> | null = null
  let streamingServerMessageId: string | null = null
  let streamingBotBubbleNumericId: number | null = null

  function formatCurrentTime() {
    return dayjs().format('HH:mm')
  }

  let wsBridge!: ReturnType<typeof createValueClawChatWebSocketBridge>

  function cancelStreamIdleTimer() {
    if (streamDoneIdleTimer !== null) {
      clearTimeout(streamDoneIdleTimer)
      streamDoneIdleTimer = null
    }
  }

  function clearLastStreamingFlag() {
    const list = messages.value
    const lastBot = [...list].reverse().find(messageRow => messageRow.role === 'bot')
    if (!lastBot?.streaming)
      return
    messages.value = list.map(messageRow => (
      messageRow.id === lastBot.id
        ? { ...messageRow, streaming: false }
        : messageRow
    ))
  }

  function finishStreamIdleToDoneState() {
    clearLastStreamingFlag()
    streamingServerMessageId = null
    streamingBotBubbleNumericId = null
    cancelStreamIdleTimer()
    if (streamStatus.value === 'streaming')
      streamStatus.value = 'done'
  }

  function bumpStreamIdleDoneTimer() {
    if (streamDoneIdleTimer !== null)
      clearTimeout(streamDoneIdleTimer)
    streamDoneIdleTimer = setTimeout(() => {
      streamDoneIdleTimer = null
      finishStreamIdleToDoneState()
    }, VALUE_CLAW_STREAM_DONE_IDLE_MS)
  }

  function resetDesiredAcceptedForPause() {
    desiredSubscriptionId = null
    acceptedSubscriptionId = null
    wsBridge.forgetPendingSubscribe()
    streamingServerMessageId = null
    streamingBotBubbleNumericId = null
    cancelStreamIdleTimer()
  }

  function pauseIncomingStream() {
    streamConsumeGen++
    resetDesiredAcceptedForPause()
    streamStatus.value = 'idle'
  }

  function disconnectStream() {
    streamConsumeGen++
    wsBridge.closeConnection()
    resetDesiredAcceptedForPause()
    streamStatus.value = 'idle'
  }

  function subscribeValueClawLive(subscriptionId: string) {
    const sub = subscriptionId.trim()
    if (!sub.length)
      return

    if (
      streamStatus.value === 'streaming'
      && desiredSubscriptionId === sub
      && acceptedSubscriptionId === sub
    ) {
      return
    }

    streamConsumeGen++
    streamingServerMessageId = null
    streamingBotBubbleNumericId = null
    desiredSubscriptionId = sub
    acceptedSubscriptionId = null
    cancelStreamIdleTimer()
    streamStatus.value = 'streaming'
    wsBridge.subscribe(sub)
  }

  wsBridge = createValueClawChatWebSocketBridge({
    onHandshakeConnected() {},
    onSubscribed(subscriptionId) {
      if (desiredSubscriptionId === null || subscriptionId !== desiredSubscriptionId)
        return
      acceptedSubscriptionId = subscriptionId
    },
    onStreamDelta(args) {
      const genHold = streamConsumeGen
      if (!acceptedSubscriptionId || args.subscriptionId !== acceptedSubscriptionId)
        return
      if (
        !(streamStatus.value === 'streaming' || streamStatus.value === 'done')
        || genHold !== streamConsumeGen
      ) {
        return
      }

      deps.onAssistantStreamMessage?.()

      streamStatus.value = 'streaming'

      bumpStreamIdleDoneTimer()

      const list = [...messages.value]
      if (
        streamingServerMessageId !== args.messageId
        || streamingBotBubbleNumericId === null
      ) {
        streamingServerMessageId = args.messageId
        streamingBotBubbleNumericId = nextId++
        list.push({
          id: streamingBotBubbleNumericId,
          role: 'bot',
          content: args.data,
          time: formatCurrentTime(),
          streaming: true
        })
      } else {
        const index = list.findIndex(messageRow => messageRow.id === streamingBotBubbleNumericId)
        if (index === -1) {
          streamingServerMessageId = null
          streamingBotBubbleNumericId = null
          return
        }
        const row = list[index]
        if (!row || row.role !== 'bot')
          return
        list[index] = {
          ...row,
          content: (row.content ?? '') + args.data,
          streaming: true
        }
      }
      messages.value = list
    },
    onServerTypedError(info: ValueClawWsServerErrorInfo) {
      clearLastStreamingFlag()
      cancelStreamIdleTimer()
      streamConsumeGen++
      resetDesiredAcceptedForPause()
      streamStatus.value = 'error'
      console.error('[ValueClaw][WS][server-error]', {
        summary: info.summary,
        detailLines: info.detailLines,
        rawFrame: info.rawFrame
      })
      toast.warning({
        msg: formatValueClawWsServerErrorForToast(info),
        duration: import.meta.env.DEV ? 10_000 : 6000,
        direction: 'vertical'
      })
    },
    onTransportEnded() {
      const wasStreaming = streamStatus.value === 'streaming'

      clearLastStreamingFlag()
      streamConsumeGen++
      cancelStreamIdleTimer()
      streamingServerMessageId = null
      streamingBotBubbleNumericId = null
      acceptedSubscriptionId = null
      desiredSubscriptionId = null
      wsBridge.forgetPendingSubscribe()
      streamStatus.value = wasStreaming ? 'error' : 'idle'
      if (wasStreaming)
        console.warn('[ValueClaw][WS][transport-ended]')
    }
  })

  function messagesToRows(records: ValueClawMessage[]): ValueClawChatMessage[] {
    return records.map((row, index) => ({
      id: index + 1,
      role: mapRoleToUi(row.role),
      content: row.content ?? '',
      time: formatDisplayTime(pickMessageTimeSource(row)),
      channel: normalizeMessageChannel(row.channel)
    }))
  }

  function resetMessagesEmpty() {
    messages.value = []
    nextId = 1
  }

  function hasActivationWelcomeMessage() {
    return messages.value.some(messageRow => messageRow.isActivationWelcome)
  }

  function createActivationWelcomeMessage(): ValueClawChatMessage {
    return {
      id: nextId++,
      role: 'bot',
      content: $t('valueClaw.activationWelcomeMessage'),
      isActivationWelcome: true
    }
  }

  /** 本次弹窗内刚完成激活成功时注入本地欢迎语（仅一条，且不与已有消息混用） */
  function ensureActivationWelcomeMessage() {
    if (hasActivationWelcomeMessage())
      return
    if (messages.value.length)
      return
    messages.value = [createActivationWelcomeMessage()]
  }

  function applySessionResult(result: ValueClawSessionResult) {
    if (result.kind === 'empty') {
      resetMessagesEmpty()
      const sub = result.subscriptionId?.trim()
      if (sub)
        subscribeValueClawLive(sub)
      return
    }
    const mapped = messagesToRows(result.records)
    messages.value = mapped
    nextId = mapped.length ? Math.max(...mapped.map(messageRow => messageRow.id)) + 1 : 1
    const sub = result.subscriptionId?.trim()
    if (sub)
      subscribeValueClawLive(sub)
  }

  const showLanding = computed(() => deps.activeSessionId.value === null)

  const chatBusy = computed(() => deps.messagesLoading.value)

  const landingInputDisabled = computed(() => chatBusy.value)

  const landingSendDisabled = computed(
    () => landingInputDisabled.value || !landingInputText.value.trim()
  )

  const chatInputDisabled = computed(() => deps.activeSessionId.value === null)

  const sendDisabled = computed(
    () => chatInputDisabled.value || !inputText.value.trim()
  )

  async function sendCore(text: string, sessionIdForSend: number | undefined, mode?: Mode) {
    try {
      let sessionId = sessionIdForSend

      if (sessionId === undefined) {
        if (!mode)
          throw new Error('Missing mode for new ValueClaw session')
        const createResult = await api_valueClawCreateSession({ mode })
        const createdSessionId = Number(createResult.sessionId)
        if (!Number.isFinite(createdSessionId))
          throw new Error('Invalid session id from create')
        sessionId = createdSessionId
        resetMessagesEmpty()
        deps.onAfterNewSession(createdSessionId)
      }

      const userMsg: ValueClawChatMessage = {
        id: nextId++,
        role: 'user',
        content: text,
        time: formatCurrentTime(),
        channel: 'HTTP'
      }
      messages.value = [...messages.value, userMsg]

      const pack = (await api_valueClawChat({
        sessionId,
        message: text
      })) as ValueClawChatResult
      const subscriptionId = pickSubscriptionId(pack)

      if (!subscriptionId) {
        cancelStreamIdleTimer()
        streamStatus.value = 'idle'
        console.warn('[ValueClaw] chat success but missing subscriptionId')
        return
      }

      subscribeValueClawLive(subscriptionId)
    } catch (error: unknown) {
      cancelStreamIdleTimer()
      console.error(error)
      if (streamStatus.value === 'streaming')
        streamStatus.value = 'idle'
    }
  }

  async function handleLandingSend(options: { mode: Mode, text?: string }) {
    const explicitText = options?.text?.trim()
    if (!explicitText && landingSendDisabled.value)
      return
    const text = explicitText ?? landingInputText.value.trim()
    if (!text.length)
      return
    if (text.length > VALUE_CLAW_CHAT_INPUT_MAX_LENGTH) {
      landingInputText.value = text.slice(0, VALUE_CLAW_CHAT_INPUT_MAX_LENGTH)
      return
    }
    landingInputText.value = ''
    await sendCore(text, undefined, options?.mode)
  }

  async function handleSend() {
    if (sendDisabled.value)
      return
    const sid = deps.activeSessionId.value
    if (sid === null)
      return
    const text = inputText.value.trim()
    if (!text.length)
      return
    if (text.length > VALUE_CLAW_CHAT_INPUT_MAX_LENGTH) {
      inputText.value = text.slice(0, VALUE_CLAW_CHAT_INPUT_MAX_LENGTH)
      return
    }
    inputText.value = ''
    await sendCore(text, sid)
  }

  watch(landingInputText, value => {
    if (value.length > VALUE_CLAW_CHAT_INPUT_MAX_LENGTH)
      landingInputText.value = value.slice(0, VALUE_CLAW_CHAT_INPUT_MAX_LENGTH)
  })

  watch(inputText, value => {
    if (value.length > VALUE_CLAW_CHAT_INPUT_MAX_LENGTH)
      inputText.value = value.slice(0, VALUE_CLAW_CHAT_INPUT_MAX_LENGTH)
  })

  function connectStreamForSubscription(subscriptionId: string | undefined) {
    const sub = subscriptionId?.trim()
    if (sub)
      subscribeValueClawLive(sub)
  }

  return {
    inputText,
    landingInputText,
    messages,
    streamStatus,
    showLanding,
    landingInputDisabled,
    landingSendDisabled,
    chatInputDisabled,
    sendDisabled,
    pauseIncomingStream,
    disconnectStream,
    resetMessagesEmpty,
    ensureActivationWelcomeMessage,
    applySessionResult,
    connectStreamForSubscription,
    handleLandingSend,
    handleSend
  }
}
