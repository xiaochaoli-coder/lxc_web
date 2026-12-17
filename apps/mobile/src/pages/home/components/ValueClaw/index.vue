<script setup lang="ts">
import type {
  ValueClawAgentStatus,
  ValueClawModePresetQuestion,
  ValueClawScheduleTask,
  ValueClawSession
} from '@valulu/api/valueClaw'
import type { Mode, ValueClawAccessBlockedReason } from './types'
import {
  api_valueClawAgentStatus,
  api_valueClawModePresetQuestions,
  api_valueClawScheduleTaskCancel,
  api_valueClawScheduleTaskDetail,
  api_valueClawScheduleTaskPageList,
  api_valueClawScheduleTaskPause,
  api_valueClawScheduleTaskResume,
  api_valueClawScheduleTaskUpdate
} from '@valulu/api/valueClaw'
import { useWotToast } from '@/hooks/useWotMessage'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { $t } from '@/utils'
import {
  getValueClawChatModeTabStyle,
  VALUE_CLAW_SESSION_TITLE_MAX
} from './chatConfig'
import ValueClawScheduleTaskEditPopup from './components/ValueClawScheduleTaskEditPopup.vue'
import DialogHeader from './DialogHeader.vue'
import { useMainWorkspace } from './hooks/useMainWorkspace'
import { useValueClawChatPanel } from './hooks/useValueClawChatPanel'
import { useValueClawQuota } from './hooks/useValueClawQuota'
import { useValueClawSession } from './hooks/useValueClawSession'
import { useValueClawTgBinding } from './hooks/useValueClawTgBinding'
import ModeIcon from './Main/ModeIcon.vue'
import { mapValueClawPresetQuestions } from './utils/presetQuestion'
import { sessionDisplayTitle, sessionListId, sessionNumericId, sessionSortTimeMs } from './utils/session'
import ValueClawChatWorkspace from './ValueClawChatWorkspace.vue'

const VALUE_CLAW_SCHEDULE_TASK_PAGE_SIZE = 100

const userStore = useUserStore()
const appStore = useAppStore()
const router = useRouter()
const toast = useWotToast()
const dialog = useDialog()

const pauseIncomingStreamHolder = shallowRef<() => void>(() => {})

const {
  sessions,
  activeSessionId: activeNumericSessionId,
  sessionsLoading,
  messagesLoading,
  sessionsUnreadPollEnabled,
  unreadSessionIdsList,
  bootstrap: bootstrapSessions,
  resumeSession,
  selectSession,
  returnToLanding,
  deleteSession,
  fetchSessions,
  updateSessionTitle,
  seedUnreadBaselineFromCurrentSessions,
  markSessionUnreadCleared,
  disableSessionsUnreadPoll
} = useValueClawSession({
  pauseIncomingStream: () => pauseIncomingStreamHolder.value()
})

const sortedSessions = computed(() =>
  [...sessions.value].sort((left, right) => sessionSortTimeMs(right) - sessionSortTimeMs(left))
)

const {
  view,
  activeMode,
  activeSessionId,
  headerTitle,
  headerMode,
  resetToIntro,
  selectIntroMode,
  openWelcome,
  openSession,
  enterChatSession
} = useMainWorkspace(sortedSessions)

const { quota, quotaLoading, refreshQuota } = useValueClawQuota()

const {
  binding,
  bindingLoading,
  authLinkLoading,
  unbindLoading,
  tgBound,
  loadBinding,
  openTelegramBindLink,
  performUnbind
} = useValueClawTgBinding()

const {
  inputText,
  landingInputText,
  messages,
  streamStatus,
  pauseIncomingStream,
  disconnectStream,
  resetMessagesEmpty,
  applySessionResult,
  connectStreamForSubscription,
  handleLandingSend,
  handleSend
} = useValueClawChatPanel({
  activeSessionId: activeNumericSessionId,
  messagesLoading,
  onAfterNewSession(sessionId) {
    activeNumericSessionId.value = sessionId
    enterChatSession(String(sessionId))
    void fetchSessions()
    refreshQuota()
  },
  onAssistantStreamMessage: refreshQuota
})

pauseIncomingStreamHolder.value = pauseIncomingStream

const sidebarExpanded = ref(false)
const sidebarListMode = ref<Mode | null>('default')
const editingSessionId = ref<string | null>(null)
const renamePopupVisible = ref(false)
const renameTitle = ref('')
const renameSubmitting = ref(false)
const agentStatus = ref<ValueClawAgentStatus | null>(null)
const agentStatusLoading = ref(false)
const sessionsLoadedOnce = ref(false)
const tgBindVisible = ref(false)
const tgInfoVisible = ref(false)
const deleteConfirmVisible = ref(false)
const deleteTarget = ref<ValueClawSession | null>(null)
const scheduleTasksLoading = ref(false)
const scheduleTasks = ref<ValueClawScheduleTask[]>([])
const pendingScheduleTaskSwitchIds = ref<string[]>([])
const scheduleTaskSwitchDraft = ref<Record<string, boolean>>({})
const scheduleTaskSwitchTimers = new Map<string, ReturnType<typeof setTimeout>>()
const scheduleTaskEditVisible = ref(false)
const editingScheduleTaskId = ref<string | null>(null)
const scheduleTaskDetail = ref<ValueClawScheduleTask | null>(null)
const scheduleTaskDetailLoading = ref(false)
const scheduleTaskUpdateLoading = ref(false)

const defaultPresetQuestions = ref<ValueClawModePresetQuestion[]>([])
const strategyPresetQuestions = ref<ValueClawModePresetQuestion[]>([])
const jobPresetQuestions = ref<ValueClawModePresetQuestion[]>([])
const modePresetQuestionsLoading = ref(false)

const guestModeCards: Mode[] = ['default', 'strategy', 'job']

function getGuestModeLabelKey(mode: Mode) {
  if (mode === 'strategy')
    return 'modeStrategyLabel'
  if (mode === 'job')
    return 'modeJobLabel'
  return 'modeDefaultLabel'
}

const shellState = computed(() => ({
  sidebarExpanded: sidebarExpanded.value,
  showNarrowOverlayShell: true,
  sidebarPopupZIndex: 115
}))

const accessReady = computed(() => !agentStatusLoading.value)

const isActivated = computed(() => agentStatus.value?.status === 2)

const balance = computed(() => {
  const raw = agentStatus.value?.balance
  if (raw === undefined || raw === null)
    return 0
  const value = Number(raw)
  return Number.isFinite(value) ? value : 0
})

const blockedReason = computed((): ValueClawAccessBlockedReason | null => {
  if (!userStore.isLogin)
    return 'not_activated'
  if (!accessReady.value)
    return null
  if (balance.value <= 0)
    return 'no_balance'
  return null
})

const canUseChat = computed(() => accessReady.value && !blockedReason.value)

const tgButtonLabel = computed(() => {
  if (bindingLoading.value)
    return $t('valueClaw.tgTagLoading')
  if (tgBound.value)
    return $t('valueClaw.tgTagBound')
  return $t('valueClaw.tgTagBind')
})

const accessState = computed(() => ({
  accessReady: accessReady.value,
  canUseChat: canUseChat.value,
  blockedReason: blockedReason.value,
  quota: quota.value ?? null,
  quotaLoading: quotaLoading.value,
  showTgEntry: !!userStore.userInfo?.id && isActivated.value,
  tgBindingLoading: bindingLoading.value,
  tgBound: tgBound.value,
  tgButtonLabel: tgButtonLabel.value
}))

const workspaceState = computed(() => {
  void appStore.locale
  return {
    view: view.value,
    activeMode: activeMode.value,
    activeSessionId: activeSessionId.value,
    headerTitle: headerTitle.value,
    headerMode: headerMode.value,
    sidebarActiveMode: sidebarListMode.value,
    modePresetQuestionsByMode: {
      default: mapValueClawPresetQuestions(defaultPresetQuestions.value),
      strategy: mapValueClawPresetQuestions(strategyPresetQuestions.value),
      job: mapValueClawPresetQuestions(jobPresetQuestions.value)
    },
    modePresetQuestionsLoading: modePresetQuestionsLoading.value
  }
})

const mergedScheduleTasks = computed(() =>
  scheduleTasks.value.map(task => {
    const draftEnabled = scheduleTaskSwitchDraft.value[task.id]
    if (draftEnabled === undefined)
      return task
    return {
      ...task,
      status: draftEnabled ? 1 : 2
    } as ValueClawScheduleTask
  })
)

const scheduleTasksVisible = computed(() =>
  sidebarListMode.value === 'job'
)

const sessionsState = computed(() => ({
  sessions: sortedSessions.value,
  initialLoading: !sessionsLoadedOnce.value && sessionsLoading.value,
  unreadSessionIds: unreadSessionIdsList.value.map(String),
  scheduleTasks: mergedScheduleTasks.value,
  scheduleTasksLoading: scheduleTasksLoading.value,
  scheduleTasksVisible: scheduleTasksVisible.value,
  pendingScheduleTaskSwitchIds: pendingScheduleTaskSwitchIds.value
}))

const editingSession = computed(() => {
  if (!editingSessionId.value)
    return null
  return sortedSessions.value.find(item => sessionListId(item) === editingSessionId.value) ?? null
})

const chatState = computed(() => ({
  messages: messages.value,
  loading: messagesLoading.value,
  composeText: inputText.value,
  landingComposeText: landingInputText.value,
  sending: streamStatus.value === 'streaming',
  showActivationWelcome: false
}))

watch(sessionsLoading, (loading, wasLoading) => {
  if (wasLoading && !loading)
    sessionsLoadedOnce.value = true
})

watch(streamStatus, status => {
  if (status === 'done' || status === 'error')
    refreshQuota()
})

watch(
  [() => view.value, activeSessionId],
  () => {
    if (view.value !== 'chat' || !activeSessionId.value)
      activeNumericSessionId.value = null
    else
      activeNumericSessionId.value = Number(activeSessionId.value)
  }
)

watch(
  [() => sidebarListMode.value],
  () => {
    if (scheduleTasksVisible.value)
      void refreshScheduleTasks()
  }
)

watch(sidebarExpanded, expanded => {
  if (expanded && sidebarListMode.value === 'job')
    void refreshScheduleTasks()
})

let sessionsPollTimer: ReturnType<typeof setInterval> | undefined

watch(
  [() => userStore.isLogin, isActivated, sessionsUnreadPollEnabled],
  ([loggedIn, activated, pollOk]) => {
    if (sessionsPollTimer !== undefined) {
      clearInterval(sessionsPollTimer)
      sessionsPollTimer = undefined
    }
    if (!loggedIn || !activated || !pollOk)
      return
    sessionsPollTimer = setInterval(() => {
      void fetchSessions({ silent: true })
    }, 60_000)
  }
)

watch(
  () => userStore.isLogin,
  async (loggedIn, prevLoggedIn) => {
    if (!loggedIn || prevLoggedIn)
      return
    await initializePanel()
  }
)

async function loadAgentStatus() {
  if (!userStore.userInfo?.id) {
    agentStatus.value = null
    return
  }
  agentStatusLoading.value = true
  try {
    agentStatus.value = await api_valueClawAgentStatus()
  } catch {
    agentStatus.value = null
  } finally {
    agentStatusLoading.value = false
  }
}

async function refreshPresetQuestions() {
  if (!userStore.userInfo?.id)
    return
  modePresetQuestionsLoading.value = true
  try {
    const [defaultList, strategyList, jobList] = await Promise.all([
      api_valueClawModePresetQuestions('default'),
      api_valueClawModePresetQuestions('strategy'),
      api_valueClawModePresetQuestions('job')
    ])
    defaultPresetQuestions.value = defaultList
    strategyPresetQuestions.value = strategyList
    jobPresetQuestions.value = jobList
  } finally {
    modePresetQuestionsLoading.value = false
  }
}

async function refreshScheduleTasks() {
  if (!userStore.userInfo?.id || !scheduleTasksVisible.value)
    return
  scheduleTasksLoading.value = true
  try {
    const page = await api_valueClawScheduleTaskPageList({
      page: 1,
      pageSize: VALUE_CLAW_SCHEDULE_TASK_PAGE_SIZE,
      statuses: [1, 2]
    })
    scheduleTasks.value = page.list ?? []
  } finally {
    scheduleTasksLoading.value = false
  }
}

async function initializePanel() {
  disableSessionsUnreadPoll()
  landingInputText.value = ''
  inputText.value = ''
  editingSessionId.value = null
  resetMessagesEmpty()
  resetToIntro()
  await loadAgentStatus()

  if (!userStore.isLogin)
    return

  if (!isActivated.value) {
    disconnectStream()
    activeNumericSessionId.value = null
    return
  }

  await Promise.all([
    bootstrapSessions(),
    refreshPresetQuestions(),
    refreshScheduleTasks()
  ])
  seedUnreadBaselineFromCurrentSessions()
  refreshQuota()
  void loadBinding()

  if (activeNumericSessionId.value != null) {
    await resumeSession()
    const meta = sessions.value.find(sessionRow => sessionNumericId(sessionRow) === activeNumericSessionId.value)
    connectStreamForSubscription(meta?.subscriptionId)
  }
}

function cleanupPanel() {
  disableSessionsUnreadPoll()
  disconnectStream()
  if (sessionsPollTimer !== undefined) {
    clearInterval(sessionsPollTimer)
    sessionsPollTimer = undefined
  }
  for (const timer of scheduleTaskSwitchTimers.values())
    clearTimeout(timer)
  scheduleTaskSwitchTimers.clear()
}

function toggleSidebar() {
  if (!userStore.isLogin) {
    onBlockedCta()
    return
  }
  sidebarExpanded.value = !sidebarExpanded.value
}

function collapseSidebar() {
  sidebarExpanded.value = false
}

function openWelcomeMode(mode: Mode) {
  inputText.value = ''
  landingInputText.value = ''
  openWelcome(mode)
  if (mode === 'job')
    void refreshScheduleTasks()
}

function onSidebarSelectMode(mode: Mode) {
  sidebarListMode.value = mode
  if (mode === 'job')
    void refreshScheduleTasks()
}

function onSidebarCreate(mode: Mode) {
  openWelcomeMode(mode)
  collapseSidebar()
}

async function onSidebarSelectSession(sessionId: string) {
  collapseSidebar()
  const numericId = Number(sessionId)
  const result = await selectSession(numericId)
  markSessionUnreadCleared(numericId)
  applySessionResult(result)
  openSession(sessionId)
}

function onStartRename(sessionId: string) {
  editingSessionId.value = sessionId
  const item = sortedSessions.value.find(row => sessionListId(row) === sessionId)
  renameTitle.value = item ? sessionDisplayTitle(item, $t('valueClaw.newChat')) : ''
  renamePopupVisible.value = true
}

function onCancelRename() {
  renamePopupVisible.value = false
  editingSessionId.value = null
  renameTitle.value = ''
}

async function handleRenameConfirm() {
  const item = editingSession.value
  if (!item)
    return

  renameSubmitting.value = true
  try {
    const ok = await updateSessionTitle(sessionNumericId(item), renameTitle.value)
    if (ok)
      onCancelRename()
  } finally {
    renameSubmitting.value = false
  }
}

function onDeleteSession(item: ValueClawSession) {
  deleteTarget.value = item
  deleteConfirmVisible.value = true
}

function closeDeleteConfirmPopup() {
  deleteConfirmVisible.value = false
  deleteTarget.value = null
}

async function handleDeleteConfirm() {
  const item = deleteTarget.value
  if (!item)
    return
  const id = sessionNumericId(item)
  const wasActive = String(id) === activeSessionId.value
  closeDeleteConfirmPopup()
  const ok = await deleteSession(id)
  if (ok && wasActive) {
    resetMessagesEmpty()
    resetToIntro()
    activeNumericSessionId.value = null
  }
}

async function onLandingSend() {
  await handleLandingSend({ mode: activeMode.value ?? 'default' })
}

function handleIntroExample(payload: { mode: Mode, text: string }) {
  const text = payload.text.trim()
  if (!text.length)
    return

  if (!canUseChat.value) {
    onBlockedCta()
    return
  }

  if (payload.mode === 'job') {
    openWelcome('job')
    landingInputText.value = text
    return
  }

  selectIntroMode(payload.mode)
  void handleLandingSend({ text, mode: payload.mode })
}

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
  scheduleTaskDetail.value = null
  scheduleTaskEditVisible.value = true
  scheduleTaskDetailLoading.value = true
  try {
    const detail = await api_valueClawScheduleTaskDetail({ taskId: task.id })
    if (editingScheduleTaskId.value === task.id)
      scheduleTaskDetail.value = detail
  } catch {
    closeScheduleTaskEditPopup()
  } finally {
    scheduleTaskDetailLoading.value = false
  }
}

function closeScheduleTaskEditPopup() {
  scheduleTaskEditVisible.value = false
  editingScheduleTaskId.value = null
  scheduleTaskDetail.value = null
}

async function onSubmitScheduleTaskUpdate(payload: {
  taskId: string
  displayName: string
  notifyOnEmpty: boolean
  startTime?: number | null
  endTime: number | null
}) {
  scheduleTaskUpdateLoading.value = true
  try {
    await api_valueClawScheduleTaskUpdate({
      taskId: payload.taskId,
      displayName: payload.displayName,
      notifyOnEmpty: payload.notifyOnEmpty,
      startTime: payload.startTime,
      endTime: payload.endTime ?? 0
    })
    closeScheduleTaskEditPopup()
    await refreshScheduleTasks()
  } finally {
    scheduleTaskUpdateLoading.value = false
  }
}

async function onCancelScheduleTask(task: ValueClawScheduleTask) {
  try {
    await dialog.confirm({
      title: $t('valueClaw.cancelTaskConfirmTitle'),
      msg: $t('valueClaw.cancelTaskConfirmBody'),
      cancelButtonText: $t('valueClaw.cancel'),
      confirmButtonText: $t('valueClaw.confirm')
    })
    await api_valueClawScheduleTaskCancel({ taskId: task.id })
    await refreshScheduleTasks()
  } catch {
    // user canceled
  }
}

function onBuyCredit() {
  uni.navigateTo({
    url: '/pages/valueClawCredit/index'
  })
}

function onBlockedCta() {
  if (!userStore.isLogin) {
    goLogin()
    return
  }
  if (blockedReason.value === 'no_balance')
    onBuyCredit()
  else
    router.push('/pages/vip/index')
}

function goLogin() {
  router.push('/pages/login/login')
}

function onTgClick() {
  if (!userStore.userInfo?.id)
    return
  if (tgBound.value)
    tgInfoVisible.value = true
  else
    tgBindVisible.value = true
}

async function onTgBindAlreadyBound() {
  tgBindVisible.value = false
  await loadBinding()
}

async function onTgInfoRequestUnbind() {
  try {
    await dialog.confirm({
      title: $t('valueClaw.tgUnbindConfirmTitle'),
      msg: $t('valueClaw.tgUnbindConfirmBody'),
      cancelButtonText: $t('valueClaw.cancel'),
      confirmButtonText: $t('valueClaw.confirm')
    })
    const ok = await performUnbind()
    if (ok)
      tgInfoVisible.value = false
  } catch {
    // user canceled
  }
}

onMounted(async () => {
  await initializePanel()
})

onBeforeUnmount(() => {
  cleanupPanel()
})
</script>

<template>
  <view class="vc-page">
    <view v-if="!userStore.isLogin" class="guest-page">
      <view class="guest-content">
        <text class="guest-title">
          {{ $t('valueClaw.introTitle') }}
        </text>
        <text class="guest-description">
          {{ $t('valueClaw.introSubtitle') }}
        </text>
        <view class="guest-mode-list">
          <view
            v-for="item in guestModeCards"
            :key="item"
            class="guest-mode-card"
            :style="getValueClawChatModeTabStyle(item, true)"
          >
            <ModeIcon :mode="item" :size="40" />
            <text class="guest-mode-label">
              {{ $t(`valueClaw.${getGuestModeLabelKey(item)}`) }}
            </text>
          </view>
        </view>
      </view>
      <view class="guest-footer">
        <wd-button type="primary" size="large" block @click="goLogin">
          {{ $t('valueClaw.loginCta') }}
        </wd-button>
      </view>
    </view>

    <template v-else>
      <DialogHeader
        :expanded="sidebarExpanded"
        :title="headerTitle"
        :mode="headerMode"
        @toggle-sidebar="toggleSidebar"
      />

      <ValueClawChatWorkspace
        :shell="shellState"
        :access="accessState"
        :workspace="workspaceState"
        :sessions="sessionsState"
        :chat="chatState"
        @create="onSidebarCreate"
        @select-mode="onSidebarSelectMode"
        @open-intro-mode="openWelcomeMode"
        @select-intro-mode="selectIntroMode"
        @use-intro-example="handleIntroExample"
        @select-session="onSidebarSelectSession"
        @start-rename="onStartRename"
        @delete="onDeleteSession"
        @collapse-sidebar="collapseSidebar"
        @blocked-cta="onBlockedCta"
        @buy-credit="onBuyCredit"
        @open-tg="onTgClick"
        @toggle-schedule-task="onToggleScheduleTask"
        @edit-schedule-task="onEditScheduleTask"
        @cancel-schedule-task="onCancelScheduleTask"
        @update:compose-text="inputText = $event"
        @update:landing-compose-text="landingInputText = $event"
        @send="handleSend"
        @landing-send="onLandingSend"
      />
    </template>

    <wd-popup v-model="renamePopupVisible" position="center" :z-index="130" @close="onCancelRename">
      <view class="modal rename-modal bg-bg-50 p-32rpx w-640rpx max-w-85vw">
        <view class="text-body-3b color-text-950">
          {{ $t('valueClaw.renameHeader') }}
        </view>
        <view class="mt-32rpx">
          <wd-input
            v-model="renameTitle"
            clearable
            no-border
            :maxlength="VALUE_CLAW_SESSION_TITLE_MAX"
            :placeholder="$t('valueClaw.renamePlaceholder')"
            class="rename-input"
            @confirm="handleRenameConfirm"
          />
        </view>
        <view class="mt-32rpx flex gap-24rpx">
          <wd-button class="flex-1" variant="plain" size="large" type="info" @click="onCancelRename">
            {{ $t('valueClaw.cancel') }}
          </wd-button>
          <wd-button class="flex-1" size="large" :loading="renameSubmitting" @click="handleRenameConfirm">
            {{ $t('valueClaw.confirm') }}
          </wd-button>
        </view>
      </view>
    </wd-popup>

    <wd-popup v-model="deleteConfirmVisible" position="center" :z-index="130" @close="closeDeleteConfirmPopup">
      <view class="modal bg-bg-50 p-32rpx w-640rpx max-w-85vw">
        <view class="text-body-3b color-text-950">
          {{ $t('valueClaw.deleteConfirmTitle') }}
        </view>
        <text class="mt-24rpx block text-body-3 color-text-950 lh-normal">
          {{ $t('valueClaw.deleteConfirmBody') }}
        </text>
        <view class="mt-32rpx flex gap-24rpx">
          <wd-button class="flex-1" variant="plain" size="large" type="info" @click="closeDeleteConfirmPopup">
            {{ $t('valueClaw.cancel') }}
          </wd-button>
          <wd-button class="flex-1" size="large" type="danger" @click="handleDeleteConfirm">
            {{ $t('valueClaw.delete') }}
          </wd-button>
        </view>
      </view>
    </wd-popup>

    <ValueClawScheduleTaskEditPopup
      v-model:visible="scheduleTaskEditVisible"
      :task="scheduleTaskDetail"
      :loading="scheduleTaskDetailLoading"
      :submitting="scheduleTaskUpdateLoading"
      @submit="onSubmitScheduleTaskUpdate"
      @closed="closeScheduleTaskEditPopup"
    />

    <wd-popup v-model="tgBindVisible" position="center" :z-index="130">
      <view class="modal bg-bg-50 p-32rpx w-640rpx max-w-85vw">
        <view class="text-body-3b color-text-950">
          {{ $t('valueClaw.tgBindTitle') }}
        </view>
        <view class="mt-24rpx flex flex-col gap-16rpx text-caption-1 color-text-700 lh-normal">
          <text>{{ $t('valueClaw.tgBindDescription') }}</text>
          <text class="text-caption-2 color-text-500">
            {{ $t('valueClaw.tgBindExpiryHint') }}
          </text>
        </view>
        <view class="mt-32rpx flex flex-col gap-16rpx">
          <wd-button type="primary" size="large" block :loading="authLinkLoading" @click="openTelegramBindLink">
            {{ $t('valueClaw.tgBindOpenButton') }}
          </wd-button>
          <wd-button size="large" block variant="plain" @click="onTgBindAlreadyBound">
            {{ $t('valueClaw.tgBindAlreadyBound') }}
          </wd-button>
          <wd-button size="large" block variant="plain" @click="tgBindVisible = false">
            {{ $t('common.close') }}
          </wd-button>
        </view>
      </view>
    </wd-popup>

    <wd-popup v-model="tgInfoVisible" position="center" :z-index="130">
      <view class="modal bg-bg-50 p-32rpx w-640rpx max-w-85vw">
        <view class="text-body-3b color-text-950">
          {{ $t('valueClaw.tgInfoTitle') }}
        </view>
        <view class="mt-24rpx flex flex-col gap-16rpx text-caption-1 color-text-700 lh-normal">
          <text>{{ $t('valueClaw.tgInfoBoundText') }}</text>
          <text v-if="binding?.botUsername" class="text-body-3b color-text-950">
            {{ binding.botUsername }}
          </text>
          <text v-else class="text-caption-2 color-text-500">
            {{ $t('valueClaw.tgInfoBotUsernameMissing') }}
          </text>
        </view>
        <view class="mt-32rpx flex flex-col gap-16rpx">
          <wd-button type="danger" size="large" block variant="plain" :loading="unbindLoading" @click="onTgInfoRequestUnbind">
            {{ $t('valueClaw.tgUnbind') }}
          </wd-button>
          <wd-button size="large" block variant="plain" @click="tgInfoVisible = false">
            {{ $t('common.close') }}
          </wd-button>
        </view>
      </view>
    </wd-popup>
  </view>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

.vc-page {
  background: var(--v-bg-50);
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.guest-page {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  background: var(--v-bg-50);
  overflow: hidden;
}

.guest-content {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 64rpx 48rpx 40rpx;
  text-align: center;
}

.guest-title {
  .text-headline-4();
  color: var(--v-text-950);
  margin-bottom: 24rpx;
}

.guest-description {
  .text-caption-1();
  color: var(--v-text-500);
  line-height: 1.7;
  max-width: 640rpx;
  margin-bottom: 56rpx;
}

.guest-mode-list {
  width: 100%;
  max-width: 640rpx;
  display: flex;
  gap: 16rpx;
}

.guest-mode-card {
  box-sizing: border-box;
  flex: 1;
  min-width: 0;
  min-height: 96rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  padding: 16rpx 8rpx;
  border: 1px solid var(--vc-mode-active-border);
  background: var(--vc-mode-active-bg);
  color: var(--vc-mode-active-color);
}

.guest-mode-label {
  .text-caption-1b();
  color: inherit;
  white-space: nowrap;
}

.guest-footer {
  flex-shrink: 0;
  padding: 24rpx 48rpx calc(168rpx + env(safe-area-inset-bottom));
  background: var(--v-bg-50);
}

.modal {
  box-sizing: border-box;
}

.rename-modal {
  overflow: hidden;
}

.rename-input {
  min-height: 80rpx;
  padding: 0 24rpx;
  border: 1px solid var(--v-border-200);
  background: var(--v-bg-000);
}
</style>
