<script setup lang="ts">
import type { ValueClawScheduleTask, ValueClawSession } from '@valulu/api/valueClaw'
import type {
  Mode,
  SessionType,
  ValueClawChatAccessState,
  ValueClawChatMessagesState,
  ValueClawChatSessionsState,
  ValueClawChatShellState,
  ValueClawChatWorkspaceState
} from './types'

import Tabs from '@/components/Tabs'
import { VALUE_CLAW_CHAT_SIDEBAR_WIDTH_PX } from './config'
import { MainColumn } from './Main'
import Sidebar from './Sidebar.vue'
import { getValueClawSessionTypeI18n } from './utils/modeLabels'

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
  'selectSessionType': [type: SessionType]
  'selectMode': [mode: Mode]
  'selectIntroMode': [mode: Mode]
  'useIntroExample': [payload: { mode: Mode, text: string }]
  'selectSession': [sessionId: string]
  'startRename': [sessionId: string]
  'saveSessionTitle': [payload: { id: string, title: string }]
  'cancelRename': []
  'delete': [item: ValueClawSession]
  'collapseSidebar': []
  'blockedCta': []
  'buyCredit': []
  'openUser': []
  'openTg': []
  'toggleScheduleTask': [payload: { taskId: string, enabled: boolean }]
  'editScheduleTask': [task: ValueClawScheduleTask]
  'cancelScheduleTask': [task: ValueClawScheduleTask]
  'update:composeText': [value: string]
  'send': []
}>()

const sidebarWidth = `${VALUE_CLAW_CHAT_SIDEBAR_WIDTH_PX}px`

const sessionTypeTabOptions = computed(() => [
  {
    label: getValueClawSessionTypeI18n('chat'),
    value: 'chat'
  },
  {
    label: getValueClawSessionTypeI18n('analysis'),
    value: 'analysis'
  }
])

const activeSessionType = computed({
  get: () => props.sessions.sessionType,
  set: value => {
    if (value === 'chat' || value === 'analysis')
      emit('selectSessionType', value)
  }
})
</script>

<template>
  <div class="dialog-body">
    <div class="session-type-tabs">
      <Tabs
        v-model="activeSessionType"
        :options="sessionTypeTabOptions"
        size="small"
      />
    </div>

    <div class="dialog-body-inner">
      <div
        class="wide-sidebar-rail"
        :class="shell.wideSidebarRailOpen && 'wide-sidebar-rail--open'"
      >
        <div class="wide-sidebar-rail-inner">
          <Sidebar
            :expanded="true"
            presentation="inline"
            :session-type="sessions.sessionType"
            :session-mode="sessions.sessionMode"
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
            :editing-session-id="sessions.editingSessionId"
            :unread-session-ids="sessions.unreadSessionIds"
            :schedule-tasks="sessions.scheduleTasks"
            :schedule-tasks-loading="sessions.scheduleTasksLoading"
            :schedule-tasks-visible="sessions.scheduleTasksVisible"
            :pending-schedule-task-switch-ids="sessions.pendingScheduleTaskSwitchIds"
            :popup-z-index="shell.sidebarPopupZIndex"
            :show-user-settings="shell.showUserSettings"
            @create="emit('create', $event)"
            @select-mode="emit('selectMode', $event)"
            @select-session="emit('selectSession', $event)"
            @start-rename="emit('startRename', $event)"
            @save-session-title="emit('saveSessionTitle', $event)"
            @cancel-rename="emit('cancelRename')"
            @delete="emit('delete', $event)"
            @blocked-cta="emit('blockedCta')"
            @buy-credit="emit('buyCredit')"
            @open-user="emit('openUser')"
            @open-tg="emit('openTg')"
            @toggle-schedule-task="emit('toggleScheduleTask', $event)"
            @edit-schedule-task="emit('editScheduleTask', $event)"
            @cancel-schedule-task="emit('cancelScheduleTask', $event)"
          />
        </div>
      </div>

      <div class="dialog-main-column">
        <MainColumn
          :view="workspace.view"
          :active-mode="workspace.activeMode"
          :active-session-id="workspace.activeSessionId"
          :header-title="workspace.headerTitle"
          :header-mode="workspace.headerMode"
          :header-session-type="workspace.headerSessionType"
          :can-use-chat="access.canUseChat"
          :compose-text="chat.composeText"
          :sending="chat.sending"
          :chat-messages="chat.messages"
          :chat-messages-loading="chat.loading"
          :mode-preset-questions-by-mode="workspace.modePresetQuestionsByMode"
          :mode-preset-questions-loading="workspace.modePresetQuestionsLoading"
          @select-intro-mode="emit('selectIntroMode', $event)"
          @use-intro-example="emit('useIntroExample', $event)"
          @update:compose-text="emit('update:composeText', $event)"
          @send="emit('send')"
        />
      </div>

      <div
        v-if="shell.showNarrowOverlayShell"
        key="narrow-drawer-layer"
        class="narrow-drawer-layer"
      >
        <Transition name="sidebar-drawer-backdrop">
          <div
            v-if="shell.sidebarExpanded || shell.n2wHandoffKeepNarrow"
            class="sidebar-drawer-backdrop"
            :class="shell.n2wHandoffKeepNarrow && 'sidebar-drawer-backdrop--fade-out'"
            aria-hidden="true"
            @click="emit('collapseSidebar')"
          />
        </Transition>
        <Sidebar
          :expanded="shell.sidebarExpanded"
          presentation="drawer"
          :session-type="sessions.sessionType"
          :session-mode="sessions.sessionMode"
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
          :editing-session-id="sessions.editingSessionId"
          :unread-session-ids="sessions.unreadSessionIds"
          :schedule-tasks="sessions.scheduleTasks"
          :schedule-tasks-loading="sessions.scheduleTasksLoading"
          :schedule-tasks-visible="sessions.scheduleTasksVisible"
          :pending-schedule-task-switch-ids="sessions.pendingScheduleTaskSwitchIds"
          :popup-z-index="shell.sidebarPopupZIndex"
          :show-user-settings="shell.showUserSettings"
          @create="emit('create', $event)"
          @select-mode="emit('selectMode', $event)"
          @select-session="emit('selectSession', $event)"
          @start-rename="emit('startRename', $event)"
          @save-session-title="emit('saveSessionTitle', $event)"
          @cancel-rename="emit('cancelRename')"
          @delete="emit('delete', $event)"
          @blocked-cta="emit('blockedCta')"
          @buy-credit="emit('buyCredit')"
          @open-user="emit('openUser')"
          @open-tg="emit('openTg')"
          @toggle-schedule-task="emit('toggleScheduleTask', $event)"
          @edit-schedule-task="emit('editScheduleTask', $event)"
          @cancel-schedule-task="emit('cancelScheduleTask', $event)"
        />
      </div>
    </div>
  </div>
</template>

<style scoped lang="less">
@import '@/layouts/components/AIChatDialog/styles/chatDialogShell.shared.less';

.session-type-tabs {
  flex-shrink: 0;
  padding: 8px 16px;
  border-bottom: 1px solid var(--v-border-200);
  background: var(--v-bg-dialog-000);
}

.dialog-main-column {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
}

.wide-sidebar-rail--open {
  width: v-bind(sidebarWidth);
  min-width: v-bind(sidebarWidth);
  max-width: v-bind(sidebarWidth);
}

.wide-sidebar-rail-inner {
  width: v-bind(sidebarWidth);
}
</style>
