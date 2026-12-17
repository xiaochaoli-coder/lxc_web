<script setup lang="ts">
import type { ValueClawScheduleTask, ValueClawSession } from '@valulu/api/valueClaw'
import type {
  Mode,
  ValueClawChatAccessState,
  ValueClawChatMessagesState,
  ValueClawChatSessionsState,
  ValueClawChatShellState,
  ValueClawChatWorkspaceState
} from './types'
import { MainColumn } from './Main'
import Sidebar from './Sidebar.vue'

interface Props {
  shell: ValueClawChatShellState
  access: ValueClawChatAccessState
  workspace: ValueClawChatWorkspaceState
  sessions: ValueClawChatSessionsState
  chat: ValueClawChatMessagesState
}

const props = defineProps<Props>()

const emit = defineEmits<{
  'create': [mode: Mode]
  'selectMode': [mode: Mode]
  'openIntroMode': [mode: Mode]
  'selectIntroMode': [mode: Mode]
  'useIntroExample': [payload: { mode: Mode, text: string }]
  'selectSession': [sessionId: string]
  'startRename': [sessionId: string]
  'delete': [item: ValueClawSession]
  'collapseSidebar': []
  'blockedCta': []
  'buyCredit': []
  'openTg': []
  'toggleScheduleTask': [payload: { taskId: string, enabled: boolean }]
  'editScheduleTask': [task: ValueClawScheduleTask]
  'cancelScheduleTask': [task: ValueClawScheduleTask]
  'update:composeText': [value: string]
  'update:landingComposeText': [value: string]
  'send': []
  'landingSend': []
}>()

const DRAWER_TRANSITION_MS = 300
const DRAWER_OPEN_DELAY_MS = 16

const drawerLayerMounted = ref(false)
const drawerExpanded = ref(false)
const backdropVisible = ref(false)
let backdropOpenTimer: ReturnType<typeof setTimeout> | undefined
let backdropUnmountTimer: ReturnType<typeof setTimeout> | undefined

function clearBackdropTimers() {
  if (backdropOpenTimer !== undefined) {
    clearTimeout(backdropOpenTimer)
    backdropOpenTimer = undefined
  }
  if (backdropUnmountTimer !== undefined) {
    clearTimeout(backdropUnmountTimer)
    backdropUnmountTimer = undefined
  }
}

function syncDrawerLayer(expanded: boolean, shellVisible: boolean) {
  clearBackdropTimers()

  if (!shellVisible) {
    drawerExpanded.value = false
    backdropVisible.value = false
    drawerLayerMounted.value = false
    return
  }

  if (expanded) {
    drawerLayerMounted.value = true
    backdropOpenTimer = setTimeout(() => {
      drawerExpanded.value = true
      backdropVisible.value = true
      backdropOpenTimer = undefined
    }, DRAWER_OPEN_DELAY_MS)
    return
  }

  drawerExpanded.value = false
  backdropVisible.value = false
  backdropUnmountTimer = setTimeout(() => {
    drawerLayerMounted.value = false
    backdropUnmountTimer = undefined
  }, DRAWER_TRANSITION_MS)
}

watch(
  () => [props.shell.sidebarExpanded, props.shell.showNarrowOverlayShell] as const,
  ([expanded, shellVisible]) => syncDrawerLayer(expanded, shellVisible),
  { immediate: true }
)

onBeforeUnmount(() => {
  clearBackdropTimers()
})
</script>

<template>
  <view class="dialog-body">
    <view class="dialog-body-inner">
      <view class="dialog-main-column">
        <MainColumn
          :view="workspace.view"
          :active-mode="workspace.activeMode"
          :active-session-id="workspace.activeSessionId"
          :header-mode="workspace.headerMode"
          :can-use-chat="access.canUseChat"
          :compose-text="chat.composeText"
          :landing-compose-text="chat.landingComposeText"
          :sending="chat.sending"
          :chat-messages="chat.messages"
          :chat-messages-loading="chat.loading"
          :mode-preset-questions-by-mode="workspace.modePresetQuestionsByMode"
          :mode-preset-questions-loading="workspace.modePresetQuestionsLoading"
          @open-intro-mode="emit('openIntroMode', $event)"
          @select-intro-mode="emit('selectIntroMode', $event)"
          @use-intro-example="emit('useIntroExample', $event)"
          @update:compose-text="emit('update:composeText', $event)"
          @update:landing-compose-text="emit('update:landingComposeText', $event)"
          @send="emit('send')"
          @landing-send="emit('landingSend')"
        />
      </view>

      <view v-if="shell.showNarrowOverlayShell && drawerLayerMounted" class="narrow-drawer-layer">
        <view
          class="sidebar-drawer-backdrop"
          :class="backdropVisible && 'is-visible'"
          @click="emit('collapseSidebar')"
        />
        <Sidebar
          :expanded="drawerExpanded"
          :active-mode="workspace.sidebarActiveMode"
          :active-session-id="workspace.activeSessionId"
          :sessions="sessions.sessions"
          :access-ready="access.accessReady"
          :can-use-chat="access.canUseChat"
          :blocked-reason="access.blockedReason"
          :quota="access.quota"
          :quota-loading="access.quotaLoading"
          :show-tg-entry="access.showTgEntry"
          :tg-binding-loading="access.tgBindingLoading"
          :tg-bound="access.tgBound"
          :tg-button-label="access.tgButtonLabel"
          :sessions-initial-loading="sessions.initialLoading"
          :unread-session-ids="sessions.unreadSessionIds"
          :schedule-tasks="sessions.scheduleTasks"
          :schedule-tasks-loading="sessions.scheduleTasksLoading"
          :schedule-tasks-visible="sessions.scheduleTasksVisible"
          :pending-schedule-task-switch-ids="sessions.pendingScheduleTaskSwitchIds"
          @create="emit('create', $event)"
          @select-mode="emit('selectMode', $event)"
          @select-session="emit('selectSession', $event)"
          @start-rename="emit('startRename', $event)"
          @delete="emit('delete', $event)"
          @blocked-cta="emit('blockedCta')"
          @buy-credit="emit('buyCredit')"
          @open-tg="emit('openTg')"
          @toggle-schedule-task="emit('toggleScheduleTask', $event)"
          @edit-schedule-task="emit('editScheduleTask', $event)"
          @cancel-schedule-task="emit('cancelScheduleTask', $event)"
        />
      </view>
    </view>
  </view>
</template>

<style scoped lang="less">
.dialog-body {
  flex: 1;
  min-height: 0;
  display: flex;
  overflow: hidden;
  background: var(--v-bg-100);
}

.dialog-body-inner {
  position: relative;
  flex: 1;
  min-width: 0;
  min-height: 0;
  display: flex;
  overflow: hidden;
}

.dialog-main-column {
  flex: 1;
  min-width: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.narrow-drawer-layer {
  position: absolute;
  inset: 0;
  z-index: 20;
  pointer-events: none;
}

.sidebar-drawer-backdrop {
  position: absolute;
  inset: 0;
  z-index: 20;
  background: rgba(0, 0, 0, 0.38);
  opacity: 0;
  pointer-events: auto;
  transition: opacity 0.3s ease;

  &.is-visible {
    opacity: 1;
  }
}

:deep(.sidebar) {
  pointer-events: auto;
}

@media (prefers-reduced-motion: reduce) {
  .sidebar-drawer-backdrop,
  .sidebar-drawer-backdrop.is-visible {
    transition-duration: 0.01ms !important;
  }
}
</style>
