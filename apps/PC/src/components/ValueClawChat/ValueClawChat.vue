<script setup lang="ts">
import type { ValueClawChatResult, ValueClawMessage, ValueClawModePresetQuestion, ValueClawScheduleTask, ValueClawSession } from '@valulu/api/valueClaw'
import type { ChatMode, Mode, SessionType, ValueClawAccessBlockedReason, ValueClawChatOpenOptions } from './types'
import {
  api_valueClawAgentStatus,
  api_valueClawChat,
  api_valueClawCreateSession,
  api_valueClawDeleteSession,
  api_valueClawMessages,
  api_valueClawModePresetQuestions,
  api_valueClawQuota,
  api_valueClawScheduleTaskCancel,
  api_valueClawScheduleTaskDetail,
  api_valueClawScheduleTaskPageList,
  api_valueClawScheduleTaskPause,
  api_valueClawScheduleTaskResume,
  api_valueClawScheduleTaskUpdate,
  api_valueClawSessions,
  api_valueClawTgAuthLink,
  api_valueClawTgBinding,
  api_valueClawTgUnbind,
  api_valueClawUpdateSessionTitle
} from '@valulu/api/valueClaw'
import { useDebounceFn, useElementSize } from '@vueuse/core'
import { useRequest, useWatcher } from 'alova/client'
import { DialogPlugin, MessagePlugin } from 'tdesign-vue-next'
import { useAuthBroadcastChannel } from '@/hooks/useAuthBroadcastChannel'
import {
  FLOATING_DIALOG_LAYER_KEYS,
  useFloatingDialogLayer
} from '@/hooks/useFloatingDialogLayer'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { parseI18nString } from '@/utils'
import { CodeType } from '@/utils/alova'
import {
  VALUE_CLAW_CHAT_INPUT_MAX_LENGTH,
  VALUE_CLAW_MESSAGE_ID_PREFIX,
  VALUE_CLAW_SESSION_TITLE_MAX,
  VALUE_CLAW_STREAM_DONE_IDLE_MS
} from './config'
import DialogHeader from './DialogHeader.vue'
import { useMainWorkspace, usePageShell, useValueClawSessionUnread, useValueClawStreamWs } from './hooks'
import ScheduleTaskEditDialog from './ScheduleTaskEditDialog.vue'
import TgBindDialog from './TgBindDialog.vue'
import TgInfoDialog from './TgInfoDialog.vue'
import { resolveRestBubbleError, setBeforeBubbleErrorCtaNavigate } from './utils/bubbleError'
import {
  createValueClawRouteNavigate,
  navigateValueClawRoute,
  setValueClawRouteNavigate
} from './utils/navigate'
import { mapValueClawPresetQuestions } from './utils/presetQuestion'
import { sessionListId } from './utils/sessionListId'
import { buildSessionTitleFromMessage } from './utils/sessionTitle'
import {
  applyAssistantStreamDelta,
  createAssistantBubbleErrorMessage,
  createAssistantStreamSession,
  createUserMessage,
  resetAssistantStreamSession
} from './utils/streamMessage'
import ValueClawChatWorkspace from './ValueClawChatWorkspace.vue'

interface ValueClawChatResponse {
  code: number
  data: ValueClawChatResult
  msg?: string
}

interface Props {
  presentation: 'dialog' | 'page'
  showHeaderToggle?: boolean
  headerExpanded?: boolean
  wideSidebarRailOpen?: boolean
  showNarrowOverlayShell?: boolean
  sidebarExpanded?: boolean
  n2wHandoffKeepNarrow?: boolean
}

const props = defineProps<Props>()

const emit = defineEmits<{
  headerMousedown: [event: MouseEvent]
  toggleSidebar: []
  openFullscreen: []
  close: []
  collapseSidebar: []
}>()

const VALUE_CLAW_SCHEDULE_TASK_PAGE_SIZE = 100
const VALUE_CLAW_DEFAULT_SESSION_TYPE: SessionType = 'chat'
const VALUE_CLAW_DEFAULT_CHAT_MODE: ChatMode = 'default'
const VALUE_CLAW_DEFAULT_ANALYSIS_MODE: Mode = 'interpretation'
const pageRootRef = useTemplateRef<HTMLElement>('pageRoot')
const { width: pageRootWidth } = useElementSize(pageRootRef)

const userStore = useUserStore()
const appStore = useAppStore()
const {
  data: authBroadcastData,
  close: closeAuthBroadcastChannel
} = useAuthBroadcastChannel()

function requireLoginMiddleware(_context: unknown, next: () => unknown) {
  if (!userStore.userInfo?.id)
    return
  return next()
}

function isChatMode(mode: Mode): mode is ChatMode {
  return mode === 'default' || mode === 'job' || mode === 'strategy'
}

function isAnalysisMode(mode: Mode) {
  return mode === 'interpretation' || mode === 'strategy' || mode === 'token_analysis'
}

function normalizeOpenOptions(options?: ValueClawChatOpenOptions): { type: SessionType, mode: Mode } {
  if (options?.type === 'analysis') {
    const mode = options.mode && isAnalysisMode(options.mode)
      ? options.mode
      : VALUE_CLAW_DEFAULT_ANALYSIS_MODE
    return { type: 'analysis', mode }
  }

  if (options?.type === 'chat') {
    const mode = options.mode && isChatMode(options.mode)
      ? options.mode
      : VALUE_CLAW_DEFAULT_CHAT_MODE
    return { type: 'chat', mode }
  }

  return {
    type: VALUE_CLAW_DEFAULT_SESSION_TYPE,
    mode: VALUE_CLAW_DEFAULT_CHAT_MODE
  }
}

function sessionSortTimeMs(session: ValueClawSession) {
  const raw = session.lastMessageTime ?? session.createTime
  if (!raw)
    return 0
  const time = new Date(raw).getTime()
  return Number.isNaN(time) ? 0 : time
}

const {
  loading: agentStatusLoading,
  data: agentStatus,
  send: refreshAgentStatus
} = useRequest(api_valueClawAgentStatus, {
  immediate: false,
  initialData: () => null,
  middleware: requireLoginMiddleware
})

const {
  loading: quotaLoading,
  data: quota,
  send: refreshQuota
} = useRequest(api_valueClawQuota, {
  immediate: false,
  initialData: () => null,
  middleware: requireLoginMiddleware
})

const quotaLoadedOnce = ref(false)

watch(quotaLoading, (loading, wasLoading) => {
  if (wasLoading && !loading)
    quotaLoadedOnce.value = true
})

const quotaInitialLoading = computed(() => !quotaLoadedOnce.value && quotaLoading.value)

const sidebarSessionType = ref<SessionType>(VALUE_CLAW_DEFAULT_SESSION_TYPE)
const sidebarListMode = ref<Mode>(VALUE_CLAW_DEFAULT_CHAT_MODE)

const {
  loading: sessionsLoading,
  data: sessionsData,
  send: refreshSessions
} = useRequest(() => api_valueClawSessions({
  type: sidebarSessionType.value,
  mode: sidebarListMode.value
}), {
  immediate: false,
  initialData: () => [] as ValueClawSession[],
  middleware: requireLoginMiddleware
})

const {
  loading: scheduleTasksLoading,
  data: scheduleTaskPageData,
  send: refreshScheduleTasks
} = useRequest(() => api_valueClawScheduleTaskPageList({
  page: 1,
  pageSize: VALUE_CLAW_SCHEDULE_TASK_PAGE_SIZE,
  statuses: [1, 2]
}), {
  immediate: false,
  initialData: () => ({ list: [], total: 0, extend: null }),
  middleware: requireLoginMiddleware
})

const presetQuestionRequestOptions = {
  immediate: false
} as const

const {
  loading: defaultPresetLoading,
  data: defaultPresetQuestions,
  send: refreshDefaultPresetQuestions
} = useRequest(() => api_valueClawModePresetQuestions('default'), {
  ...presetQuestionRequestOptions,
  initialData: () => [] as ValueClawModePresetQuestion[]
})

const {
  loading: strategyPresetLoading,
  data: strategyPresetQuestions,
  send: refreshStrategyPresetQuestions
} = useRequest(() => api_valueClawModePresetQuestions('strategy'), {
  ...presetQuestionRequestOptions,
  initialData: () => [] as ValueClawModePresetQuestion[]
})

const {
  loading: jobPresetLoading,
  data: jobPresetQuestions,
  send: refreshJobPresetQuestions
} = useRequest(() => api_valueClawModePresetQuestions('job'), {
  ...presetQuestionRequestOptions,
  initialData: () => [] as ValueClawModePresetQuestion[]
})

const {
  loading: tgBindingLoading,
  data: tgBinding,
  send: refreshTgBinding
} = useRequest(api_valueClawTgBinding, {
  immediate: false,
  initialData: () => null,
  middleware: requireLoginMiddleware
}).onError(() => {
  MessagePlugin.error({ content: $t('valueClaw.tgBindingLoadFailed') }).then()
})

const {
  loading: authLinkLoading,
  send: fetchTgAuthLink
} = useRequest(api_valueClawTgAuthLink, {
  immediate: false
})

const {
  loading: unbindLoading,
  send: sendTgUnbind
} = useRequest(api_valueClawTgUnbind, {
  immediate: false
})

const tgBindVisible = ref(false)
const tgInfoVisible = ref(false)

const tgBound = computed(() => tgBinding.value?.bound === true)

const tgButtonLabel = computed(() => {
  if (tgBindingLoading.value)
    return $t('valueClaw.tgTagLoading')
  if (tgBound.value)
    return $t('valueClaw.tgTagBound')
  return $t('valueClaw.tgTagBind')
})

const floatingLayer = useFloatingDialogLayer(FLOATING_DIALOG_LAYER_KEYS.VALUE_CLAW_CHAT)

const nestedOverlayZIndex = computed(() => {
  if (props.presentation === 'dialog')
    return floatingLayer.zIndex.value + 200
  return 9000
})

const sessionsLoadedOnce = ref(false)

watch(sessionsLoading, (loading, wasLoading) => {
  if (wasLoading && !loading)
    sessionsLoadedOnce.value = true
})

const sessionsInitialLoading = computed(() => !sessionsLoadedOnce.value)

const sortedSessions = computed(() =>
  [...(sessionsData.value ?? [])].sort((left, right) => sessionSortTimeMs(right) - sessionSortTimeMs(left))
)

const {
  unreadSessionIdsList,
  patchSessionSubscriptionInList,
  resolveSessionIdBySubscription,
  markSessionUnread,
  clearSessionUnread,
  resetAllUnread,
  bumpSessionToTop
} = useValueClawSessionUnread(sessionsData)

const editingSessionId = ref<string | null>(null)
const composeText = ref('')
const sending = ref(false)
const pendingScheduleTaskSwitchIds = ref<string[]>([])
const scheduleTaskSwitchDraft = ref<Record<string, boolean>>({})
const scheduleTaskSwitchTimers = new Map<string, ReturnType<typeof setTimeout>>()
const scheduleTaskEditVisible = ref(false)
const editingScheduleTaskId = ref<string | null>(null)

const {
  view,
  activeMode,
  activeSessionId,
  headerTitle,
  headerMode,
  headerSessionType,
  resetToIntro,
  selectIntroMode,
  openWelcome,
  openSession,
  enterChatSession
} = useMainWorkspace(sortedSessions)

const scheduleTasks = computed<ValueClawScheduleTask[]>(() => scheduleTaskPageData.value?.list ?? [])

const scheduleTasksVisible = computed(() => selectedModeForTasks())

function selectedModeForTasks() {
  return sidebarSessionType.value === 'chat' && (
    sidebarListMode.value === 'job'
    || activeMode.value === 'job'
    || headerMode.value === 'job'
  )
}

const mergedScheduleTasks = computed<ValueClawScheduleTask[]>(() =>
  scheduleTasks.value.map(task => {
    const draftEnabled = scheduleTaskSwitchDraft.value[task.id]
    if (draftEnabled === undefined)
      return task
    return {
      ...task,
      status: draftEnabled ? 1 : 2
    }
  })
)

function chatMessagesMiddleware(_context: unknown, next: () => unknown) {
  if (!userStore.userInfo?.id || !activeSessionId.value)
    return
  const sessionId = Number(activeSessionId.value)
  if (!Number.isFinite(sessionId))
    return
  return next()
}

const {
  loading: chatMessagesLoadingRaw,
  data: chatMessagesData
} = useWatcher(
  () => api_valueClawMessages(Number(activeSessionId.value!)),
  [activeSessionId],
  {
    immediate: false,
    initialData: () => [] as ValueClawMessage[],
    middleware: chatMessagesMiddleware,
    abortLast: true
  }
)

const chatMessagesLoading = computed(() => !!activeSessionId.value && chatMessagesLoadingRaw.value)

const displayMessages = ref<ValueClawMessage[]>([])

const assistantStreamSession = createAssistantStreamSession()
let streamDoneIdleTimer: ReturnType<typeof setTimeout> | null = null

function cancelStreamIdleTimer() {
  if (streamDoneIdleTimer === null)
    return
  clearTimeout(streamDoneIdleTimer)
  streamDoneIdleTimer = null
}

function resetAssistantStreamState() {
  resetAssistantStreamSession(assistantStreamSession)
  cancelStreamIdleTimer()
}

function pushBubbleError(resolved: { messageId: string, content: string }) {
  resetAssistantStreamState()
  displayMessages.value = [
    ...displayMessages.value,
    createAssistantBubbleErrorMessage(resolved)
  ]
}

function bumpStreamIdleDoneTimer() {
  if (streamDoneIdleTimer !== null)
    clearTimeout(streamDoneIdleTimer)
  streamDoneIdleTimer = setTimeout(() => {
    streamDoneIdleTimer = null
    resetAssistantStreamSession(assistantStreamSession)
  }, VALUE_CLAW_STREAM_DONE_IDLE_MS)
}

function isLandingView() {
  return view.value === 'intro' || view.value === 'welcome'
}

async function refreshJobSidebarData() {
  if (!userStore.userInfo?.id)
    return
  await refreshScheduleTasks()
}

const debouncedRefreshScheduleTasks = useDebounceFn(() => {
  void refreshJobSidebarData()
}, 500)

const {
  connectStream,
  ensureStreamConnectionBeforeSend,
  disconnectStream,
  subscribeStream,
  unsubscribeStream,
  forgetPendingSubscribe,
  getAcceptedSubscriptionId
} = useValueClawStreamWs({
  onConnected() {
    if (selectedModeForTasks())
      void refreshJobSidebarData()
  },
  onStreamDelta(args) {
    const subscriptionId = args.subscriptionId.trim()
    if (!subscriptionId.length)
      return

    void refreshQuota()

    const sessionId = resolveSessionIdBySubscription(subscriptionId)
    if (!sessionId)
      return

    const isCurrentSession = view.value === 'chat' && activeSessionId.value === sessionId

    if (isCurrentSession) {
      bumpStreamIdleDoneTimer()
      displayMessages.value = applyAssistantStreamDelta(displayMessages.value, assistantStreamSession, {
        messageId: args.messageId,
        delta: args.data
      })
      return
    }

    markSessionUnread(sessionId)
    bumpSessionToTop(sessionId)
  },
  onServerTypedError(message) {
    handleServerTypedError(message)
  },
  onScheduleTaskChanged() {
    debouncedRefreshScheduleTasks()
  }
})

function handleServerTypedError(message: string) {
  resetAssistantStreamState()
  forgetPendingSubscribe()

  if (view.value !== 'chat' || !activeSessionId.value) {
    console.warn('[ValueClaw] WS error (no active chat view):', message)
    return
  }

  const content = message.trim()
  if (!content.length)
    return

  pushBubbleError({
    messageId: VALUE_CLAW_MESSAGE_ID_PREFIX.ERROR_WS,
    content
  })
}

function isActiveSessionStreaming() {
  if (view.value !== 'chat' || !activeSessionId.value)
    return false
  const accepted = getAcceptedSubscriptionId()
  if (!accepted)
    return false
  const session = (sessionsData.value ?? []).find((item: ValueClawSession) => sessionListId(item) === activeSessionId.value)
  return session?.subscriptionId?.trim() === accepted
}

function shouldSkipHistorySync() {
  if (sending.value)
    return true
  if (isActiveSessionStreaming())
    return true
  return false
}

function syncDisplayMessagesFromHistory() {
  if (shouldSkipHistorySync())
    return
  if (!activeSessionId.value) {
    displayMessages.value = []
    return
  }
  if (chatMessagesLoadingRaw.value)
    return
  const history = chatMessagesData.value ?? []
  if (sending.value && !history.length && displayMessages.value.length)
    return
  displayMessages.value = [...history]
}

watch([chatMessagesData, chatMessagesLoadingRaw], () => {
  syncDisplayMessagesFromHistory()
}, { immediate: true })

watch(view, currentView => {
  if (sending.value)
    return
  if (currentView === 'intro' || currentView === 'welcome')
    displayMessages.value = []
})

watch(activeSessionId, (sessionId, prevSessionId) => {
  const previousSession = prevSessionId
    ? (sessionsData.value ?? []).find(item => sessionListId(item) === prevSessionId)
    : undefined
  if (prevSessionId && prevSessionId !== sessionId) {
    if (previousSession?.subscriptionId)
      unsubscribeStream(previousSession.subscriptionId)
  }
  if (sessionId) {
    const nextSession = (sessionsData.value ?? []).find(
      item => sessionListId(item) === sessionId
    )
    if (nextSession?.subscriptionId && nextSession.subscriptionId !== previousSession?.subscriptionId)
      subscribeStream(nextSession.subscriptionId)
  }
  resetAssistantStreamState()
  if (!sessionId) {
    if (!sending.value)
      displayMessages.value = []
    return
  }
  if (prevSessionId !== undefined && sessionId !== prevSessionId && !sending.value)
    displayMessages.value = []
  syncDisplayMessagesFromHistory()
})

const accessReady = computed(() => !userStore.isLogin || !agentStatusLoading.value)

const showTgEntry = computed(() =>
  !!userStore.userInfo?.id
  && accessReady.value
  && agentStatus.value?.status === 2
)

const balance = computed(() => {
  const raw = agentStatus.value?.balance
  if (raw === undefined || raw === null)
    return 0
  const num = Number(raw)
  return Number.isFinite(num) ? num : 0
})

const blockedReason = computed((): ValueClawAccessBlockedReason | null => {
  if (!accessReady.value)
    return null
  if (!userStore.isLogin)
    return 'login_required'
  const status = agentStatus.value
  if (!status || status.status !== 2)
    return 'not_activated'
  if (balance.value <= 0)
    return 'no_balance'
  return null
})

const canUseChat = computed(() => accessReady.value && !blockedReason.value)

const {
  loading: scheduleTaskDetailLoading,
  data: scheduleTaskDetail,
  send: fetchScheduleTaskDetail
} = useRequest(() => api_valueClawScheduleTaskDetail({
  taskId: editingScheduleTaskId.value!
}), {
  immediate: false,
  initialData: () => null,
  middleware: requireLoginMiddleware
})

const activeScheduleTaskDetail = computed(() =>
  editingScheduleTaskId.value && scheduleTaskDetail.value?.id === editingScheduleTaskId.value
    ? scheduleTaskDetail.value
    : null
)

const {
  loading: scheduleTaskUpdateLoading,
  send: submitScheduleTaskUpdate
} = useRequest(api_valueClawScheduleTaskUpdate, {
  immediate: false
})

const {
  loading: scheduleTaskCancelLoading,
  send: submitScheduleTaskCancel
} = useRequest(api_valueClawScheduleTaskCancel, {
  immediate: false
})

function patchPendingScheduleTaskSwitch(taskId: string, enabled: boolean) {
  scheduleTaskSwitchDraft.value = {
    ...scheduleTaskSwitchDraft.value,
    [taskId]: enabled
  }
}

function clearPendingScheduleTaskSwitch(taskId: string) {
  const nextDraft = { ...scheduleTaskSwitchDraft.value }
  delete nextDraft[taskId]
  scheduleTaskSwitchDraft.value = nextDraft
  pendingScheduleTaskSwitchIds.value = pendingScheduleTaskSwitchIds.value.filter(id => id !== taskId)
}

function pushPendingScheduleTaskSwitch(taskId: string) {
  if (pendingScheduleTaskSwitchIds.value.includes(taskId))
    return
  pendingScheduleTaskSwitchIds.value = [...pendingScheduleTaskSwitchIds.value, taskId]
}

async function applyScheduleTaskSwitch(taskId: string, enabled: boolean) {
  pushPendingScheduleTaskSwitch(taskId)
  try {
    if (enabled)
      await api_valueClawScheduleTaskResume({ taskId })
    else
      await api_valueClawScheduleTaskPause({ taskId })
    clearPendingScheduleTaskSwitch(taskId)
    await refreshScheduleTasks()
  } catch {
    clearPendingScheduleTaskSwitch(taskId)
    await refreshScheduleTasks()
  }
}

const pageShell = usePageShell(pageRootWidth)

const shellSidebar = computed(() => {
  if (props.presentation === 'page') {
    return {
      sidebarExpanded: pageShell.sidebarExpanded.value,
      n2wHandoffKeepNarrow: pageShell.n2wHandoffKeepNarrow.value,
      wideSidebarRailOpen: pageShell.wideSidebarRailOpen.value,
      showNarrowOverlayShell: pageShell.showNarrowOverlayShell.value,
      showHeaderToggle: pageShell.showHeaderToggle.value,
      headerExpanded: pageShell.headerExpanded.value
    }
  }
  return {
    sidebarExpanded: props.sidebarExpanded ?? false,
    n2wHandoffKeepNarrow: props.n2wHandoffKeepNarrow ?? false,
    wideSidebarRailOpen: props.wideSidebarRailOpen ?? false,
    showNarrowOverlayShell: props.showNarrowOverlayShell ?? false,
    showHeaderToggle: props.showHeaderToggle ?? false,
    headerExpanded: props.headerExpanded ?? false
  }
})

async function bootstrap() {
  const sessionsTask = refreshSessions()
  const tasks: Promise<unknown>[] = [
    refreshAgentStatus(),
    refreshQuota(),
    sessionsTask,
    refreshJobSidebarData(),
    refreshDefaultPresetQuestions(),
    refreshStrategyPresetQuestions(),
    refreshJobPresetQuestions()
  ]
  if (userStore.userInfo?.id)
    tasks.push(refreshTgBinding())
  await Promise.all(tasks)
  activateLatestSession(sessionsData.value ?? [])
}

/** 弹窗/页面打开时由外层调用：重置视图并刷新 agent 状态 */
async function refreshAfterLoginBroadcast() {
  await userStore.getUserInfo()
  if (!userStore.userInfo?.id)
    return

  const sessionsTask = refreshSessions()
  await Promise.all([
    refreshAgentStatus(),
    refreshQuota(),
    sessionsTask,
    refreshTgBinding()
  ])

  if (!activeSessionId.value)
    activateLatestSession(sessionsData.value ?? [])
}

function resetAfterLogoutBroadcast() {
  disconnectStream()
  forgetPendingSubscribe()
  resetAssistantStreamState()
  editingSessionId.value = null
  composeText.value = ''
  sending.value = false
  displayMessages.value = []
  resetAllUnread()
  resetToIntro()
  agentStatus.value = null
  quota.value = null
  quotaLoadedOnce.value = false
  sessionsData.value = []
  scheduleTaskPageData.value = { list: [], total: 0, extend: null }
  tgBinding.value = null
  tgBindVisible.value = false
  tgInfoVisible.value = false
}

watch(authBroadcastData, message => {
  if (message?.type === 'login_success') {
    void refreshAfterLoginBroadcast()
    return
  }
  if (message?.type === 'logout_success')
    resetAfterLogoutBroadcast()
})

onUnmounted(() => {
  closeAuthBroadcastChannel()
})

function applyOpenOptions(options?: ValueClawChatOpenOptions) {
  const normalized = normalizeOpenOptions(options)
  sidebarSessionType.value = normalized.type
  sidebarListMode.value = normalized.mode
}

async function onOpen(options?: ValueClawChatOpenOptions) {
  editingSessionId.value = null
  composeText.value = ''
  sending.value = false
  resetAllUnread()
  resetToIntro()
  applyOpenOptions(options)
  setBeforeBubbleErrorCtaNavigate(() => {
    if (props.presentation === 'dialog')
      emit('close')
  })
  setValueClawRouteNavigate(createValueClawRouteNavigate({
    presentation: props.presentation,
    closeDialog: () => emit('close')
  }))
  await bootstrap()
  connectStream()
}

function onClose() {
  disconnectStream()
  setBeforeBubbleErrorCtaNavigate(undefined)
  setValueClawRouteNavigate(null)
}

function removeOptimisticUserMessage(index: number) {
  if (index < 0)
    return
  displayMessages.value = displayMessages.value.filter((_, itemIndex) => itemIndex !== index)
}

function patchSessionTitleInList(sessionId: number, title: string) {
  const list = sessionsData.value
  if (!list?.length)
    return
  const index = list.findIndex((item: ValueClawSession) => item.id === sessionId)
  if (index === -1)
    return
  const next = [...list]
  next[index] = { ...next[index]!, title }
  sessionsData.value = next
}

async function applyFirstMessageSessionTitle(sessionId: number, message: string) {
  const title = buildSessionTitleFromMessage(message)
  if (!title.length)
    return
  patchSessionTitleInList(sessionId, title)
  try {
    await api_valueClawUpdateSessionTitle(sessionId, { title })
    void refreshSessions()
  } catch {
    void refreshSessions()
  }
}

async function handleSend(options?: { text?: string, mode?: Mode }) {
  if (!canUseChat.value)
    return

  const text = (options?.text ?? composeText.value).trim()
  if (!text.length)
    return

  if (text.length > VALUE_CLAW_CHAT_INPUT_MAX_LENGTH) {
    composeText.value = text.slice(0, VALUE_CLAW_CHAT_INPUT_MAX_LENGTH)
    return
  }

  if (!ensureStreamConnectionBeforeSend())
    return

  composeText.value = ''
  sending.value = true

  let optimisticUserIndex = -1
  let createdNewSession = false

  try {
    let sessionId: number

    if (isLandingView()) {
      const requestedMode = options?.mode ?? activeMode.value ?? VALUE_CLAW_DEFAULT_CHAT_MODE
      const mode = isChatMode(requestedMode) ? requestedMode : VALUE_CLAW_DEFAULT_CHAT_MODE
      const createResult = await api_valueClawCreateSession({ mode })
      sessionId = Number(createResult.sessionId)
      if (!Number.isFinite(sessionId))
        throw new Error('Invalid session id from create')
      createdNewSession = true
      displayMessages.value = []
      enterChatSession(String(sessionId))
      await refreshSessions()
    } else if (activeSessionId.value) {
      sessionId = Number(activeSessionId.value)
      if (!Number.isFinite(sessionId))
        throw new Error('Invalid session id')
    } else {
      throw new Error('No active session')
    }

    const userMessage = createUserMessage({ content: text })
    displayMessages.value = [...displayMessages.value, userMessage]
    optimisticUserIndex = displayMessages.value.length - 1

    const json = (await api_valueClawChat({
      sessionId,
      message: text
    })) as unknown as ValueClawChatResponse

    if (json.code !== CodeType.SUCCESS) {
      const stateMsg = json.msg ? parseI18nString(json.msg) : undefined
      const resolved = resolveRestBubbleError(json.code, stateMsg)
      resetAssistantStreamState()
      if (resolved)
        pushBubbleError(resolved)
      else
        console.warn('[ValueClaw] Unmatched REST error:', json.code, stateMsg)
      return
    }

    void refreshQuota()

    const pack = json.data
    const subscriptionId = pack.subscriptionId?.trim()
    const userMessageId = pack.messageId?.trim()

    if (userMessageId && optimisticUserIndex !== -1) {
      const next = [...displayMessages.value]
      next[optimisticUserIndex] = {
        ...next[optimisticUserIndex]!,
        messageId: userMessageId
      }
      displayMessages.value = next
    }

    if (!subscriptionId) {
      console.warn('[ValueClaw] chat success but missing subscriptionId')
      return
    }

    resetAssistantStreamState()
    subscribeStream(subscriptionId)
    patchSessionSubscriptionInList(String(sessionId), subscriptionId)
    if (createdNewSession)
      void applyFirstMessageSessionTitle(sessionId, text)
    void refreshAgentStatus()
  } catch (err) {
    console.error(err)
    removeOptimisticUserMessage(optimisticUserIndex)
    composeText.value = text
  } finally {
    sending.value = false
  }
}

function handleIntroExample(payload: { mode: Mode, text: string }) {
  const text = payload.text.trim()
  if (!text.length)
    return

  if (payload.mode === 'job') {
    openWelcome('job')
    composeText.value = text
    return
  }

  if (!canUseChat.value)
    return

  selectIntroMode(payload.mode)
  void handleSend({ text, mode: payload.mode })
}

function onStartRename(sessionId: string) {
  editingSessionId.value = sessionId
}

function onCancelRename() {
  editingSessionId.value = null
}

async function onSaveSessionTitle(payload: { id: string, title: string }) {
  const { id, title } = payload
  editingSessionId.value = null
  const original = sortedSessions.value.find(item => sessionListId(item) === id)
  const originalTitle = original?.title?.trim() || $t('valueClaw.newChat')
  if (!original || title === originalTitle)
    return
  if (!title.length || title.length > VALUE_CLAW_SESSION_TITLE_MAX) {
    MessagePlugin.warning({
      content: $t('valueClaw.titleLengthInvalid', { max: VALUE_CLAW_SESSION_TITLE_MAX })
    }).then()
    return
  }
  try {
    await api_valueClawUpdateSessionTitle(Number(id), { title })
    await refreshSessions()
  } catch {
    // 错误提示由 Alova 拦截器统一处理
  }
}

function onDeleteSession(item: ValueClawSession) {
  if (editingSessionId.value === sessionListId(item))
    editingSessionId.value = null

  const wasActive = sessionListId(item) === activeSessionId.value
  const dialog = DialogPlugin.confirm({
    header: $t('valueClaw.deleteConfirmTitle'),
    body: $t('valueClaw.deleteConfirmBody'),
    confirmBtn: $t('valueClaw.confirm'),
    cancelBtn: $t('valueClaw.cancel'),
    zIndex: 9000,
    onConfirm: async () => {
      dialog.destroy()
      try {
        if (item.subscriptionId)
          unsubscribeStream(item.subscriptionId)
        await api_valueClawDeleteSession(item.id)
        await refreshSessions()
        if (wasActive) {
          composeText.value = ''
          resetToIntro()
        }
      } catch {
        // 错误提示由 Alova 拦截器统一处理
      }
    }
  })
}

function openWelcomeMode(mode: Mode) {
  composeText.value = ''
  openWelcome(mode)
  if (mode === 'job')
    void refreshJobSidebarData()
}

function pickLatestSession(list: ValueClawSession[]) {
  return [...list].sort((left, right) => sessionSortTimeMs(right) - sessionSortTimeMs(left))[0] ?? null
}

function activateLatestSession(list: ValueClawSession[]) {
  const latestSession = pickLatestSession(list)
  if (!latestSession)
    return
  const sessionId = sessionListId(latestSession)
  clearSessionUnread(sessionId)
  openSession(sessionId)
}

async function onSidebarSelectMode(mode: Mode) {
  sidebarListMode.value = mode
  const list = await refreshSessions()
  activateLatestSession(list ?? [])
  if (mode === 'job')
    void refreshJobSidebarData()
}

async function onSidebarSelectSessionType(type: SessionType) {
  sidebarSessionType.value = type
  sidebarListMode.value = type === 'analysis'
    ? VALUE_CLAW_DEFAULT_ANALYSIS_MODE
    : VALUE_CLAW_DEFAULT_CHAT_MODE
  editingSessionId.value = null
  const list = await refreshSessions()
  activateLatestSession(list ?? [])
}

function onSidebarCreate(mode: Mode) {
  if (!isChatMode(mode))
    return
  openWelcomeMode(mode)
  collapseSidebar()
}

function onSidebarSelectSession(sessionId: string) {
  composeText.value = ''
  clearSessionUnread(sessionId)
  openSession(sessionId)
}

function onToggleScheduleTask(payload: { taskId: string, enabled: boolean }) {
  patchPendingScheduleTaskSwitch(payload.taskId, payload.enabled)
  const prevTimer = scheduleTaskSwitchTimers.get(payload.taskId)
  if (prevTimer)
    clearTimeout(prevTimer)
  const timer = setTimeout(() => {
    scheduleTaskSwitchTimers.delete(payload.taskId)
    void applyScheduleTaskSwitch(payload.taskId, payload.enabled)
  }, 500)
  scheduleTaskSwitchTimers.set(payload.taskId, timer)
}

async function onEditScheduleTask(task: ValueClawScheduleTask) {
  if (!task.editable)
    return
  editingScheduleTaskId.value = task.id
  scheduleTaskEditVisible.value = true
  try {
    await fetchScheduleTaskDetail()
  } catch {
    closeScheduleTaskEditDialog()
  }
}

function closeScheduleTaskEditDialog() {
  scheduleTaskEditVisible.value = false
  editingScheduleTaskId.value = null
}

async function onSubmitScheduleTaskUpdate(payload: {
  taskId: string
  displayName: string
  notifyOnEmpty: boolean
  startTime?: number
  endTime?: number
}) {
  try {
    await submitScheduleTaskUpdate(payload)
    closeScheduleTaskEditDialog()
    await refreshJobSidebarData()
  } catch {
    // Error messaging is handled by the shared request layer.
  }
}

function onCancelScheduleTask(task: ValueClawScheduleTask) {
  if (!task.cancelable)
    return

  const dialog = DialogPlugin.confirm({
    header: $t('valueClaw.cancelTaskConfirmTitle'),
    body: $t('valueClaw.cancelTaskConfirmBody'),
    confirmBtn: $t('valueClaw.confirm'),
    cancelBtn: $t('valueClaw.cancel'),
    zIndex: nestedOverlayZIndex.value + 100,
    onConfirm: async () => {
      dialog.destroy()
      try {
        await submitScheduleTaskCancel({ taskId: task.id })
        await refreshJobSidebarData()
      } catch {
        // Error messaging is handled by the shared request layer.
      }
    }
  })
}

function onBuyCredit() {
  navigateValueClawRoute('ValueClawCredit')
}

function onOpenUser() {
  navigateValueClawRoute('User')
}

function onBlockedCta() {
  if (blockedReason.value === 'login_required')
    navigateValueClawRoute('Login')
  else if (blockedReason.value === 'no_balance')
    navigateValueClawRoute('ValueClawCredit')
  else
    navigateValueClawRoute('VIP')
}

function collapseSidebar() {
  if (props.presentation === 'page')
    pageShell.collapseSidebar()
  else
    emit('collapseSidebar')
}

function toggleSidebar() {
  if (props.presentation === 'page')
    pageShell.toggleSidebar()
  else
    emit('toggleSidebar')
}

function onTgClick() {
  if (!userStore.userInfo?.id)
    return
  if (tgBound.value)
    tgInfoVisible.value = true
  else
    tgBindVisible.value = true
}

function onTgBindAlreadyBound() {
  void refreshTgBinding()
}

async function openTelegramBindLink() {
  try {
    const url = String(await fetchTgAuthLink() ?? '').trim()
    if (!url) {
      MessagePlugin.warning({ content: $t('valueClaw.tgAuthLinkMissing') }).then()
      return false
    }
    window.open(url, '_blank', 'noopener,noreferrer')
    return true
  } catch {
    return false
  }
}

async function performUnbind() {
  try {
    await sendTgUnbind()
    await refreshTgBinding()
    MessagePlugin.success({ content: $t('valueClaw.tgUnbindSuccess') }).then()
    return true
  } catch {
    MessagePlugin.error({ content: $t('valueClaw.tgUnbindFailed') }).then()
    return false
  }
}

function onTgInfoRequestUnbind() {
  const dialog = DialogPlugin.confirm({
    header: $t('valueClaw.tgUnbindConfirmTitle'),
    body: $t('valueClaw.tgUnbindConfirmBody'),
    confirmBtn: $t('valueClaw.confirm'),
    cancelBtn: $t('valueClaw.cancel'),
    zIndex: nestedOverlayZIndex.value + 100,
    onConfirm: async () => {
      dialog.destroy()
      const ok = await performUnbind()
      if (ok)
        tgInfoVisible.value = false
    }
  })
}

defineExpose({
  resetToIntro,
  bootstrap,
  onOpen,
  onClose,
  ensureStreamConnectionBeforeSend,
  subscribeStream
})

const workspaceShell = computed(() => ({
  wideSidebarRailOpen: shellSidebar.value.wideSidebarRailOpen,
  showNarrowOverlayShell: shellSidebar.value.showNarrowOverlayShell,
  sidebarExpanded: shellSidebar.value.sidebarExpanded,
  n2wHandoffKeepNarrow: shellSidebar.value.n2wHandoffKeepNarrow,
  sidebarPopupZIndex: props.presentation === 'dialog'
    ? floatingLayer.zIndex.value + 100
    : 9100,
  showUserSettings: props.presentation === 'page'
}))

const workspaceAccess = computed(() => ({
  accessReady: accessReady.value,
  canUseChat: canUseChat.value,
  blockedReason: blockedReason.value,
  quota: quota.value,
  quotaLoading: quotaInitialLoading.value,
  showTgEntry: showTgEntry.value,
  tgBindingLoading: tgBindingLoading.value,
  tgBound: tgBound.value,
  tgButtonLabel: tgButtonLabel.value
}))

const workspaceView = computed(() => {
  void appStore.locale
  return {
    view: view.value,
    activeMode: activeMode.value,
    activeSessionId: activeSessionId.value,
    headerTitle: headerTitle.value,
    headerMode: headerMode.value,
    headerSessionType: headerSessionType.value,
    sidebarActiveMode: sidebarListMode.value,
    sidebarSessionType: sidebarSessionType.value,
    modePresetQuestionsByMode: {
      default: mapValueClawPresetQuestions(defaultPresetQuestions.value),
      strategy: mapValueClawPresetQuestions(strategyPresetQuestions.value),
      job: mapValueClawPresetQuestions(jobPresetQuestions.value)
    },
    modePresetQuestionsLoading: defaultPresetLoading.value
      || strategyPresetLoading.value
      || jobPresetLoading.value
  }
})

const workspaceSessions = computed(() => ({
  sessions: sortedSessions.value,
  initialLoading: sessionsInitialLoading.value,
  editingSessionId: editingSessionId.value,
  unreadSessionIds: unreadSessionIdsList.value,
  scheduleTasks: mergedScheduleTasks.value,
  scheduleTasksLoading: scheduleTasksLoading.value,
  scheduleTasksVisible: scheduleTasksVisible.value,
  pendingScheduleTaskSwitchIds: pendingScheduleTaskSwitchIds.value,
  sessionType: sidebarSessionType.value,
  sessionMode: sidebarListMode.value
}))

const workspaceChat = computed(() => ({
  messages: displayMessages.value,
  loading: chatMessagesLoading.value,
  composeText: composeText.value,
  sending: sending.value
}))

const workspaceListeners = {
  'create': onSidebarCreate,
  'selectSessionType': onSidebarSelectSessionType,
  'selectMode': onSidebarSelectMode,
  selectIntroMode,
  'useIntroExample': handleIntroExample,
  'selectSession': onSidebarSelectSession,
  'startRename': onStartRename,
  'saveSessionTitle': onSaveSessionTitle,
  'cancelRename': onCancelRename,
  'delete': onDeleteSession,
  collapseSidebar,
  'blockedCta': onBlockedCta,
  'buyCredit': onBuyCredit,
  'openUser': onOpenUser,
  'openTg': onTgClick,
  'toggleScheduleTask': onToggleScheduleTask,
  'editScheduleTask': onEditScheduleTask,
  'cancelScheduleTask': onCancelScheduleTask,
  'update:composeText': (value: string) => {
    composeText.value = value
  },
  'send': handleSend
}
</script>

<template>
  <div
    ref="pageRoot"
    class="vc-value-claw-chat-root"
    :class="presentation === 'page' ? 'vc-value-claw-chat-page' : 'vc-value-claw-chat-dialog'"
  >
    <template v-if="presentation === 'page'">
      <DialogHeader
        variant="page"
        :show-toggle="shellSidebar.showHeaderToggle"
        :expanded="shellSidebar.headerExpanded"
        @toggle-sidebar="toggleSidebar"
      />

      <ValueClawChatWorkspace
        :shell="workspaceShell"
        :access="workspaceAccess"
        :workspace="workspaceView"
        :sessions="workspaceSessions"
        :chat="workspaceChat"
        v-on="workspaceListeners"
      />
    </template>

    <template v-else>
      <DialogHeader
        variant="dialog"
        :show-toggle="shellSidebar.showHeaderToggle"
        :expanded="shellSidebar.headerExpanded"
        @header-mousedown="emit('headerMousedown', $event)"
        @toggle-sidebar="toggleSidebar"
        @open-fullscreen="emit('openFullscreen')"
        @close="emit('close')"
      />

      <ValueClawChatWorkspace
        :shell="workspaceShell"
        :access="workspaceAccess"
        :workspace="workspaceView"
        :sessions="workspaceSessions"
        :chat="workspaceChat"
        v-on="workspaceListeners"
      />
    </template>

    <TgBindDialog
      v-model:visible="tgBindVisible"
      :auth-link-loading="authLinkLoading"
      :overlay-z-index="nestedOverlayZIndex"
      @open-telegram="void openTelegramBindLink()"
      @already-bound="onTgBindAlreadyBound"
    />

    <TgInfoDialog
      v-model:visible="tgInfoVisible"
      :bot-username="tgBinding?.botUsername"
      :unbind-loading="unbindLoading"
      :overlay-z-index="nestedOverlayZIndex"
      @request-unbind="onTgInfoRequestUnbind"
    />

    <ScheduleTaskEditDialog
      v-model:visible="scheduleTaskEditVisible"
      :task="activeScheduleTaskDetail"
      :loading="scheduleTaskDetailLoading"
      :submitting="scheduleTaskUpdateLoading"
      :overlay-z-index="nestedOverlayZIndex"
      @submit="onSubmitScheduleTaskUpdate"
      @closed="editingScheduleTaskId = null"
    />
  </div>
</template>

<style scoped lang="less">
.vc-value-claw-chat-root {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.vc-value-claw-chat-page {
  position: fixed;
  inset: 0;
  z-index: 1;
  display: flex;
  flex-direction: column;
  background: var(--v-bg-dialog-000);
  overflow: hidden;

  :deep(.dialog-body) {
    flex: 1;
    min-height: 0;
    height: auto;
  }
}
</style>
