<script setup lang="ts">
import type { ValueClawQuota, ValueClawScheduleTask, ValueClawSession } from '@valulu/api/valueClaw'
import type { Mode, ValueClawAccessBlockedReason } from './types'
import dayjs from 'dayjs'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'
import {
  getValueClawChatModeTabStyle,
  VALUE_CLAW_CHAT_SIDEBAR_WIDTH_RPX
} from './chatConfig'
import ModeIcon from './Main/ModeIcon.vue'
import SidebarCreditPanel from './SidebarCreditPanel.vue'
import { getValueClawModeI18n, useValueClawChatModeList } from './utils/modeLabels'
import { normalizeSessionMode, sessionDisplayTitle, sessionListId } from './utils/session'

interface Props {
  expanded: boolean
  activeMode: Mode | null
  activeSessionId: string | null
  sessions: ValueClawSession[]
  sessionsInitialLoading?: boolean
  unreadSessionIds?: string[]
  scheduleTasks?: ValueClawScheduleTask[]
  scheduleTasksLoading?: boolean
  scheduleTasksVisible?: boolean
  pendingScheduleTaskSwitchIds?: string[]
  accessReady: boolean
  canUseChat: boolean
  blockedReason: ValueClawAccessBlockedReason | null
  quota: ValueClawQuota | null
  quotaLoading?: boolean
  showTgEntry?: boolean
  tgBindingLoading?: boolean
  tgBound?: boolean
  tgButtonLabel?: string
}

const props = withDefaults(defineProps<Props>(), {
  sessionsInitialLoading: false,
  unreadSessionIds: () => [],
  scheduleTasks: () => [],
  scheduleTasksLoading: false,
  scheduleTasksVisible: false,
  pendingScheduleTaskSwitchIds: () => [],
  quotaLoading: false,
  showTgEntry: false,
  tgBindingLoading: false,
  tgBound: false,
  tgButtonLabel: ''
})

const emit = defineEmits<{
  create: [mode: Mode]
  selectMode: [mode: Mode]
  selectSession: [sessionId: string]
  startRename: [sessionId: string]
  delete: [item: ValueClawSession]
  toggleScheduleTask: [payload: { taskId: string, enabled: boolean }]
  editScheduleTask: [task: ValueClawScheduleTask]
  cancelScheduleTask: [task: ValueClawScheduleTask]
  blockedCta: []
  buyCredit: []
  openTg: []
}>()

const appStore = useAppStore()
const modeList = useValueClawChatModeList()

const sidebarWidth = `${VALUE_CLAW_CHAT_SIDEBAR_WIDTH_RPX}rpx`

const iconColor = computed(() => appStore.semanticColor.icon['500'])
const dangerIconColor = computed(() => appStore.semanticColor.state.error['500'])

const currentSession = computed(() =>
  props.sessions.find(item => sessionListId(item) === props.activeSessionId) ?? null
)

const selectedMode = computed<Mode | null>(() =>
  props.activeMode ?? (currentSession.value ? normalizeSessionMode(currentSession.value.mode) : null)
)

const filteredSessions = computed(() => {
  if (!selectedMode.value)
    return props.sessions
  return props.sessions.filter(item => normalizeSessionMode(item.mode) === selectedMode.value)
})

const showSessionsEmpty = computed(() =>
  !props.sessionsInitialLoading && !filteredSessions.value.length
)

const showScheduleTasks = computed(() =>
  props.scheduleTasksVisible && selectedMode.value === 'job'
)

const createSessionMode = computed<Mode>(() => selectedMode.value ?? 'default')

const showScheduleTasksEmpty = computed(() =>
  !props.scheduleTasksLoading && !props.scheduleTasks.length
)

function handleItemClick(item: ValueClawSession) {
  emit('selectSession', sessionListId(item))
}

function sessionHasUnread(sessionId: string) {
  return props.unreadSessionIds.includes(sessionId)
}

function formatSessionListTime(session: ValueClawSession) {
  const raw = session.lastMessageTime ?? session.createTime
  if (!raw)
    return ''
  const time = dayjs(raw)
  if (!time.isValid())
    return ''
  return time.format('MM/DD HH:mm')
}

function isScheduleTaskEnabled(task: ValueClawScheduleTask) {
  return task.status === 1
}

function isScheduleTaskSwitchDisabled(task: ValueClawScheduleTask) {
  if (props.pendingScheduleTaskSwitchIds.includes(task.id))
    return true
  if (task.status === 3 || task.status === 4)
    return true
  if (task.status === 1)
    return !task.pausable
  if (task.status === 2)
    return !task.resumable
  return true
}

function handleScheduleTaskToggle(task: ValueClawScheduleTask, state: { value?: boolean } | boolean) {
  const enabled = typeof state === 'boolean' ? state : !!state.value
  emit('toggleScheduleTask', { taskId: task.id, enabled })
}
</script>

<template>
  <view
    class="sidebar"
    :class="!expanded && 'is-collapsed'"
  >
    <view class="panel">
      <view class="sidebar-main">
        <view class="mode-tabs">
          <view
            v-for="item in modeList"
            :key="item.mode"
            class="mode-tab"
            :class="selectedMode === item.mode && 'is-active'"
            :style="getValueClawChatModeTabStyle(item.mode, selectedMode === item.mode)"
            @click="emit('selectMode', item.mode)"
          >
            <view class="mode-tab-icon">
              <ModeIcon :mode="item.mode" :size="40" />
            </view>
            <text class="mode-tab-label">
              {{ getValueClawModeI18n(item.mode, 'label') }}
            </text>
          </view>
        </view>

        <view class="list-wrap">
          <view class="list-create">
            <wd-button size="small" type="primary" plain block @click="emit('create', createSessionMode)">
              {{ $t('valueClaw.newSession') }}
            </wd-button>
          </view>

          <view class="section">
            <view class="recent-header">
              <text class="recent-label">
                {{ $t('valueClaw.recentChats') }}
              </text>
            </view>
            <scroll-view scroll-y class="list-scroll">
              <view v-if="showSessionsEmpty" class="list-empty">
                {{ $t('valueClaw.sessionsEmpty') }}
              </view>
              <view v-else class="list">
                <view
                  v-for="item in filteredSessions"
                  :key="sessionListId(item)"
                  class="item"
                  :class="{
                    'is-active': sessionListId(item) === activeSessionId,
                  }"
                  @click="handleItemClick(item)"
                >
                  <view class="item-title-row">
                    <text class="item-title">
                      {{ sessionDisplayTitle(item, $t('valueClaw.newChat')) }}
                    </text>
                    <view
                      v-if="sessionHasUnread(sessionListId(item))"
                      class="item-unread-dot"
                    />
                  </view>
                  <view class="item-meta-row">
                    <text v-if="formatSessionListTime(item)" class="item-time">
                      {{ formatSessionListTime(item) }}
                    </text>
                    <view class="item-actions" @click.stop>
                      <view class="item-action-btn" @click="emit('startRename', sessionListId(item))">
                        <SvgIcon icon="PencilSquare" size="32" :color="iconColor" :fixed-color="false" />
                      </view>
                      <view class="item-action-btn" @click="emit('delete', item)">
                        <SvgIcon icon="Delete1" size="32" :color="iconColor" :fixed-color="false" />
                      </view>
                    </view>
                  </view>
                </view>
              </view>
            </scroll-view>
          </view>

          <view v-if="showScheduleTasks" class="task-section">
            <view class="recent-header recent-header--tasks">
              <text class="recent-label">
                {{ $t('valueClaw.myTasks') }}
              </text>
            </view>
            <scroll-view scroll-y class="list-scroll">
              <view v-if="showScheduleTasksEmpty" class="list-empty">
                {{ $t('valueClaw.scheduleTasksEmpty') }}
              </view>
              <view v-else class="task-list">
                <view v-for="task in scheduleTasks" :key="task.id" class="task-item">
                  <text class="task-item-title" :class="isScheduleTaskEnabled(task) && 'is-active'">
                    {{ task.displayName }}
                  </text>
                  <view class="task-item-actions">
                    <wd-switch
                      :model-value="isScheduleTaskEnabled(task)"
                      :disabled="isScheduleTaskSwitchDisabled(task)"
                      size="small"
                      @change="handleScheduleTaskToggle(task, $event)"
                    />
                    <view class="item-action-btn" :class="!task.editable && 'is-disabled'" @click="task.editable && emit('editScheduleTask', task)">
                      <SvgIcon icon="PencilSquare" size="32" :color="iconColor" :fixed-color="false" />
                    </view>
                    <view class="item-action-btn" :class="!task.cancelable && 'is-disabled'" @click="task.cancelable && emit('cancelScheduleTask', task)">
                      <SvgIcon icon="Delete1" size="32" :color="dangerIconColor" :fixed-color="false" />
                    </view>
                  </view>
                </view>
              </view>
            </scroll-view>
          </view>
        </view>
      </view>

      <view class="footer">
        <SidebarCreditPanel
          :loading="!accessReady || quotaLoading"
          :can-use-chat="canUseChat"
          :blocked-reason="blockedReason"
          :quota="quota"
          @cta="emit('blockedCta')"
          @buy="emit('buyCredit')"
        />

        <wd-button
          v-if="showTgEntry"
          block
          size="small"
          :type="tgBound ? 'success' : 'info'"
          :plain="!tgBound"
          :loading="tgBindingLoading"
          @click="emit('openTg')"
        >
          {{ tgButtonLabel }}
        </wd-button>
      </view>
    </view>
  </view>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

.sidebar {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  z-index: 30;
  width: v-bind(sidebarWidth);
  min-width: v-bind(sidebarWidth);
  flex-shrink: 0;
  background: var(--v-bg-000);
  border-right: 1px solid var(--v-border-200);
  box-shadow: 8rpx 0 32rpx rgba(0, 0, 0, 0.08);
  transition:
    transform 0.3s ease,
    box-shadow 0.3s ease,
    border-color 0.3s ease;
  transform: translateX(0);

  &.is-collapsed {
    transform: translateX(-100%);
    border-right-color: transparent;
    box-shadow: none;
    pointer-events: none;
  }
}

.panel {
  box-sizing: border-box;
  width: v-bind(sidebarWidth);
  min-width: v-bind(sidebarWidth);
  height: 100%;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.sidebar-main {
  flex: 1;
  min-height: 0;
  display: flex;
  align-items: stretch;
  overflow: hidden;
}

.mode-tabs {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
  padding: 16rpx 12rpx;
  flex-shrink: 0;
  align-items: center;
  width: 152rpx;
  box-sizing: border-box;
}

.mode-tab {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  width: 128rpx;
  min-height: 112rpx;
  padding: 12rpx 8rpx;
  background: var(--v-bg-000);

  &.is-active {
    background: var(--vc-mode-active-bg);
    color: var(--vc-mode-active-color);
  }
}

.mode-tab-icon {
  display: flex;
  align-items: center;
  justify-content: center;
}

.mode-tab-label {
  .text-caption-3();
  width: 100%;
  color: inherit;
  text-align: center;
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
}

.list-wrap {
  flex: 1;
  min-height: 0;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 32rpx;
  overflow: hidden;
  padding: 32rpx;
}

.list-create {
  flex-shrink: 0;
}

.section,
.task-section {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.task-section {
  padding-top: 32rpx;
  border-top: 1px solid var(--v-border-200);
}

.recent-header {
  display: flex;
  align-items: center;
  gap: 8rpx;
  padding-bottom: 32rpx;
  flex-shrink: 0;
}

.recent-label {
  .text-caption-2();
  color: var(--v-text-400);
}

.list-scroll {
  flex: 1;
  height: 0;
  min-height: 0;
}

.list-empty {
  .text-caption-2();
  color: var(--v-text-400);
  padding: 16rpx 24rpx;
  text-align: center;
}

.item {
  padding: 16rpx 24rpx;
  margin-bottom: 8rpx;
  background-color: transparent;

  &.is-active {
    background-color: var(--v-bg-brand-1-light);
  }
}

.item-title-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
  min-width: 0;
  height: 40rpx;
}

.item-title {
  .text-caption-1();
  flex: 1;
  min-width: 0;
  height: 40rpx;
  line-height: 40rpx;
  color: var(--v-text-800);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.item.is-active .item-title {
  color: var(--v-text-brand-1);
}

.item-unread-dot {
  flex-shrink: 0;
  width: 12rpx;
  height: 12rpx;
  border-radius: 50%;
  background: var(--v-state-error-500);
}

.item-meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8rpx;
  margin-top: 8rpx;
  min-height: 48rpx;
}

.item-time {
  .text-caption-2();
  flex: 1;
  min-width: 0;
  color: var(--v-text-400);
  line-height: 48rpx;
  white-space: nowrap;
}

.item-actions,
.task-item-actions {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 4rpx;
}

.item-action-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 48rpx;
  height: 48rpx;
  padding: 0 4rpx;
}

.item-action-btn.is-disabled {
  opacity: 0.35;
}

.task-item {
  display: flex;
  align-items: center;
  gap: 32rpx;
  min-height: 48rpx;
  margin-bottom: 32rpx;
  justify-content: space-between;
}

.task-item-title {
  .text-caption-1();
  flex: 1;
  min-width: 0;
  color: var(--v-text-800);
  line-height: 40rpx;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.footer {
  flex-shrink: 0;
  margin-top: auto;
  border-top: 1px solid var(--v-border-200);
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  padding: 24rpx 24rpx calc(24rpx + var(--tabbar-height));
}
</style>
