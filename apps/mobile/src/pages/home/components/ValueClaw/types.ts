import type {
  ValueClawApiModeValue,
  ValueClawMessage,
  ValueClawModePresetQuestion,
  ValueClawQuota,
  ValueClawScheduleTask,
  ValueClawSession
} from '@valulu/api/valueClaw'

export interface ValueClawChatMessage {
  id: number
  role: 'bot' | 'user'
  content: string
  time?: string
  streaming?: boolean
  channel?: 'HTTP' | 'TG_POOL'
  /** 激活后本地模拟的欢迎语，不参与服务端对账 */
  isActivationWelcome?: boolean
}

export type ValueClawSessionResult
  = | { kind: 'history', records: ValueClawMessage[], subscriptionId?: string }
    | { kind: 'empty', subscriptionId?: string }

export type Mode = ValueClawApiModeValue

export type MainView = 'intro' | 'welcome' | 'chat'

export type ValueClawAccessBlockedReason
  = | 'not_activated'
    | 'vip_invalid'
    | 'no_balance'

export interface ValueClawPresetQuestionViewModel {
  id: number
  mode: Mode
  title: string
  questionText: string
}

export interface ValueClawChatShellState {
  sidebarExpanded: boolean
  showNarrowOverlayShell: boolean
  sidebarPopupZIndex: number
}

export interface ValueClawChatAccessState {
  accessReady: boolean
  canUseChat: boolean
  blockedReason: ValueClawAccessBlockedReason | null
  quota: ValueClawQuota | null
  quotaLoading: boolean
  showTgEntry: boolean
  tgBindingLoading: boolean
  tgBound: boolean
  tgButtonLabel: string
}

export interface ValueClawChatWorkspaceState {
  view: MainView
  activeMode: Mode | null
  activeSessionId: string | null
  headerTitle: string
  headerMode: Mode | null
  sidebarActiveMode: Mode | null
  modePresetQuestionsByMode: Record<Mode, ValueClawPresetQuestionViewModel[]>
  modePresetQuestionsLoading: boolean
}

export interface ValueClawChatSessionsState {
  sessions: ValueClawSession[]
  initialLoading: boolean
  unreadSessionIds: string[]
  scheduleTasks: ValueClawScheduleTask[]
  scheduleTasksLoading: boolean
  scheduleTasksVisible: boolean
  pendingScheduleTaskSwitchIds: string[]
}

export interface ValueClawChatMessagesState {
  messages: ValueClawChatMessage[]
  loading: boolean
  composeText: string
  landingComposeText: string
  sending: boolean
  showActivationWelcome: boolean
}

export type ValueClawModePresetQuestionSource = ValueClawModePresetQuestion
