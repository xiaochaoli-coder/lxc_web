import type { ValueClawApiModeValue, ValueClawMessage, ValueClawQuota, ValueClawScheduleTask, ValueClawSession, ValueClawSessionTypeValue } from '@valulu/api/valueClaw'
import type { ValueClawPresetQuestionViewModel } from './utils/presetQuestion'

/**
 * 会话模式，与后端 `ValueClawApiMode` 一致。
 * - `default`：通用分析
 * - `job`：求职模式
 * - `strategy`：策略分析
 */
export type Mode = ValueClawApiModeValue
export type SessionType = ValueClawSessionTypeValue
export type ChatMode = Extract<Mode, 'default' | 'job' | 'strategy'>
export type AnalysisMode = Extract<Mode, 'interpretation' | 'strategy' | 'token_analysis'>

export interface ValueClawChatOpenOptions {
  type?: SessionType
  mode?: Mode
}

/**
 * 右侧主工作区当前展示的视图。
 * - `intro`：新建会话 Intro（Footer 可选模式 Tab）
 * - `welcome`：某模式的欢迎页（侧栏模式 Tab 可切换）
 * - `chat`：已选会话的聊天区
 */
export type MainView = 'intro' | 'welcome' | 'chat'

/**
 * `GET /valueclaw/agent/status` 解析后的不可用原因。
 * 为 `null` 表示已就绪且可聊天。
 */
export type ValueClawAccessBlockedReason
  = | 'login_required'
    | 'not_activated'
    | 'no_balance'

/**
 * 浮窗/全屏页侧栏壳层布局状态。
 * 由 `useSidebarLayout`（弹窗）或 `usePageShell`（全屏页）产出，经 `ValueClawChatWorkspace` 的 `shell` 传入。
 */
export interface ValueClawChatShellState {
  /** 宽屏（≥断点）时左侧 rail 是否展开占位；窄屏时为 `false` */
  wideSidebarRailOpen: boolean
  /** 是否挂载窄屏抽屉层（含遮罩 + drawer 侧栏）；宽屏 handoff 期间也可能为 `true` */
  showNarrowOverlayShell: boolean
  /** 窄屏抽屉侧栏是否处于展开态（用户点击 header 切换） */
  sidebarExpanded: boolean
  /** 窄屏→宽屏切换时，短暂保留 drawer 动画，避免布局突变 */
  n2wHandoffKeepNarrow: boolean
  /** 侧栏内下拉（如模式筛选）的 popup z-index */
  sidebarPopupZIndex: number
  /** 全屏页模式下侧栏用户区展示设置入口（语言/主题） */
  showUserSettings: boolean
}

/**
 * Agent 准入与额度状态。
 * 来自 `ValueClawChat` 根组件对 `api_valueClawAgentStatus` 的解析，经 `access` 分组传入侧栏与主栏。
 */
export interface ValueClawChatAccessState {
  /** agent/status 首次请求是否已结束（不论成功失败） */
  accessReady: boolean
  /** 是否允许输入与发消息；`accessReady && !blockedReason` */
  canUseChat: boolean
  /** 不可聊天时的具体原因；可聊天时为 `null` */
  blockedReason: ValueClawAccessBlockedReason | null
  /** 兼容额度（侧栏展示）；未就绪时为 `null` */
  quota: ValueClawQuota | null
  /** `GET /valueclaw/quota` 是否请求中，用于侧栏额度区 loading */
  quotaLoading: boolean
  /** 是否展示侧栏 TG 绑定入口（已登录且 agent 已激活） */
  showTgEntry: boolean
  /** `GET /valueclaw/tg/binding` 是否请求中 */
  tgBindingLoading: boolean
  /** 是否已绑定 Telegram Bot */
  tgBound: boolean
  /** 侧栏 TG 按钮文案 */
  tgButtonLabel: string
}

/**
 * 主工作区视图与 Header 展示态。
 * 主要来自 `useMainWorkspace`，经 `workspace` 分组传入 `MainColumn` 与侧栏。
 */
export interface ValueClawChatWorkspaceState {
  /** 当前主视图：Intro / 欢迎页 / 聊天 */
  view: MainView
  /** Intro 或欢迎页选中的模式；进入 `chat` 后通常为 `null` */
  activeMode: Mode | null
  /** 当前打开的会话 ID（列表项 `id` 的字符串形式）；无选中时为 `null` */
  activeSessionId: string | null
  /** `MainHeader` 标题文案 */
  headerTitle: string
  /** `MainHeader` 模式 Tag；Intro 时为 `null` */
  headerMode: Mode | null
  headerSessionType: SessionType | null
  /** 侧栏模式 Tab 高亮；仅 `view === 'welcome'` 时有值 */
  sidebarActiveMode: Mode | null
  sidebarSessionType: SessionType
  /** 三模式预设问题（已 `parseI18nString`）；`bootstrap` 拉取后缓存 */
  modePresetQuestionsByMode: Record<ChatMode, ValueClawPresetQuestionViewModel[]>
  /** 预设问题是否请求中 */
  modePresetQuestionsLoading: boolean
}

/**
 * 侧栏「最近对话」列表相关状态。
 * 会话数据为 API 原始 `ValueClawSession[]`（仅排序，不做 DTO 映射）。
 */
export interface ValueClawChatSessionsState {
  /** 按最近消息时间倒序的会话列表 */
  sessions: ValueClawSession[]
  /** 是否处于首次拉取 sessions 阶段（仅首次为 `true`，刷新不重开 loading UI） */
  initialLoading: boolean
  /** 正在内联重命名的会话 ID（列表项 `id` 的字符串形式）；无编辑时为 `null` */
  editingSessionId: string | null
  /** WS 收到非当前会话消息时的未读 sessionId 列表 */
  unreadSessionIds: string[]
  scheduleTasks: ValueClawScheduleTask[]
  scheduleTasksLoading: boolean
  scheduleTasksVisible: boolean
  pendingScheduleTaskSwitchIds: string[]
  sessionType: SessionType
  sessionMode: Mode
}

/**
 * 聊天消息区状态。
 * 消息为 API `ValueClawMessage[]`（历史直传 + 前端工厂构造，见 `utils/streamMessage.ts`）。
 */
export interface ValueClawChatMessagesState {
  /** 当前会话的消息列表（历史 + 乐观/流式） */
  messages: ValueClawMessage[] /** 当前会话消息是否正在请求中（`useWatcher` on `activeSessionId`） */
  loading: boolean
  /** Footer 输入框文案 */
  composeText: string
  /** 是否正在发送（createSession + chat 请求中） */
  sending: boolean
}
