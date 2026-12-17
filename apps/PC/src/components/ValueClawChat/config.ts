import type { Icon } from '@valulu/svg-library'
import type { AnalysisMode, ChatMode, Mode, SessionType } from './types'

export { ValueClawApiMode } from '@valulu/api/valueClaw'
export type { ValueClawApiModeValue } from '@valulu/api/valueClaw'

/** 侧栏展开宽度（px） */
export const VALUE_CLAW_CHAT_SIDEBAR_WIDTH_PX = 372

/** 弹窗宽度 ≥ 此值（px）时侧栏内联常驻；低于此值时侧栏以抽屉形式展开/收起。 */
export const VALUE_CLAW_CHAT_SIDEBAR_BREAKPOINT_WIDTH = 860

/** 主栏（Header + 视图区 + Footer）最大宽度（px）；超出时水平居中 */
export const VALUE_CLAW_CHAT_MAIN_COLUMN_MAX_WIDTH_PX = 960

/** 聊天消息是否展示头像（用户图 + 助手字母 V） */
export const VALUE_CLAW_CHAT_SHOW_MESSAGE_AVATAR = true

/** 弹窗默认宽度（px） */
export const VALUE_CLAW_CHAT_DEFAULT_WIDTH = 960

/** 弹窗默认高度（px，对应 useDialogLayout 的 body 高度） */
export const VALUE_CLAW_CHAT_DEFAULT_HEIGHT = 700

/** 窄屏抽屉 → 宽屏内联侧栏 handoff 动画时长（ms） */
export const VALUE_CLAW_CHAT_N2W_HANDOFF_MS = 300

/** 输入框最大字符数（UI 壳阶段前端约束） */
export const VALUE_CLAW_CHAT_INPUT_MAX_LENGTH = 10_000

/** Intro 页每模式最多展示的预设问题数量；完整列表在对应 Welcome 页展示 */
export const VALUE_CLAW_CHAT_INTRO_PRESET_QUESTION_LIMIT = 3

/** 全屏独立页路由路径 */
export const VALUE_CLAW_CHAT_PAGE_PATH = '/valueClaw'

/** 会话标题最大长度（对接手册 PUT /valueclaw/sessions/{id}/title） */
export const VALUE_CLAW_SESSION_TITLE_MAX = 100

/** WS subscribe 频道，与手册 `channel: valueclaw` 一致 */
export const VALUE_CLAW_WS_CHANNEL = 'valueclaw'

/** 流式帧间隔超过此值视为上一条助手消息结束，下一条同 messageId 也开新气泡 */
export const VALUE_CLAW_STREAM_DONE_IDLE_MS = 2_000

/**
 * 本地构造 `ValueClawMessage.messageId` 时使用的前缀约定。
 *
 * 服务端下发的 messageId 为纯 ID，无前缀。以下仅用于前端临时插入的错误气泡；
 * `GET .../messages` 全量同步后会被覆盖，不持久化。
 *
 * - REST：`error-rest:{CodeType}`，如 `error-rest:16002`
 * - WS：`error-ws:`（固定，正文取 WS `type:error` 帧的 message）
 */
export const VALUE_CLAW_MESSAGE_ID_PREFIX = {
  /** REST 业务码错误前缀 */
  ERROR_REST: 'error-rest:',
  /** WS 原文错误前缀 */
  ERROR_WS: 'error-ws:'
} as const

/** 为 true 时输出 ValueClaw stream WebSocket 调试日志（console.warn） */
export const VALUE_CLAW_STREAM_WS_DEBUG = true

export interface ValueClawChatModeTheme {
  hoverBorderColor: string
  activeBackground: string
  activeBorderColor: string
  activeColor: string
  accentColor: string
}

export interface ValueClawChatModeConfig {
  mode: Mode
  icon: string
  svgIcon: Icon
  theme: ValueClawChatModeTheme
}

export interface ValueClawChatSessionTypeConfig {
  type: SessionType
}

/** 三模式色系（default / strategy / job，与后端 ValueClawApiMode 一致） */
export const VALUE_CLAW_CHAT_MODE_THEME: Record<Mode, ValueClawChatModeTheme> = {
  default: {
    hoverBorderColor: 'var(--v-state-success-500)',
    activeBackground: 'var(--v-state-success-50)',
    activeBorderColor: 'var(--v-state-success-500)',
    activeColor: 'var(--v-state-success-500)',
    accentColor: 'var(--v-state-success-500)'
  },
  strategy: {
    hoverBorderColor: 'var(--v-state-warning-500)',
    activeBackground: 'var(--v-state-warning-50)',
    activeBorderColor: 'var(--v-state-warning-500)',
    activeColor: 'var(--v-state-warning-500)',
    accentColor: 'var(--v-state-warning-500)'
  },
  job: {
    hoverBorderColor: 'var(--v-state-brand-3-500)',
    activeBackground: 'var(--v-bg-brand-3-light)',
    activeBorderColor: 'var(--v-state-brand-3-500)',
    activeColor: 'var(--v-state-brand-3-500)',
    accentColor: 'var(--v-state-brand-3-500)'
  },
  interpretation: {
    hoverBorderColor: 'var(--v-state-success-500)',
    activeBackground: 'var(--v-state-success-50)',
    activeBorderColor: 'var(--v-state-success-500)',
    activeColor: 'var(--v-state-success-500)',
    accentColor: 'var(--v-state-success-500)'
  },
  token_analysis: {
    hoverBorderColor: 'var(--v-state-brand-3-500)',
    activeBackground: 'var(--v-bg-brand-3-light)',
    activeBorderColor: 'var(--v-state-brand-3-500)',
    activeColor: 'var(--v-state-brand-3-500)',
    accentColor: 'var(--v-state-brand-3-500)'
  }
}

/** 模式元数据（侧栏 Tab、Intro、Header 等共用） */
export const VALUE_CLAW_CHAT_SESSION_TYPE_LIST: ValueClawChatSessionTypeConfig[] = [
  { type: 'chat' },
  { type: 'analysis' }
]

export const VALUE_CLAW_CHAT_MODE_LIST: Array<ValueClawChatModeConfig & { mode: ChatMode }> = [
  {
    mode: 'default',
    icon: '📊',
    svgIcon: 'ContentStatistic',
    theme: VALUE_CLAW_CHAT_MODE_THEME.default
  },
  {
    mode: 'strategy',
    icon: '⚡',
    svgIcon: 'DecentWorkAndEconomicGrowth',
    theme: VALUE_CLAW_CHAT_MODE_THEME.strategy
  },
  {
    mode: 'job',
    icon: '🎯',
    svgIcon: 'TimeSet2',
    theme: VALUE_CLAW_CHAT_MODE_THEME.job
  }
]

export const VALUE_CLAW_ANALYSIS_MODE_LIST: Array<ValueClawChatModeConfig & { mode: AnalysisMode }> = [
  {
    mode: 'interpretation',
    icon: '',
    svgIcon: 'ContentStatistic',
    theme: VALUE_CLAW_CHAT_MODE_THEME.interpretation
  },
  {
    mode: 'strategy',
    icon: '',
    svgIcon: 'DecentWorkAndEconomicGrowth',
    theme: VALUE_CLAW_CHAT_MODE_THEME.strategy
  },
  {
    mode: 'token_analysis',
    icon: '',
    svgIcon: 'SignalInterpretation',
    theme: VALUE_CLAW_CHAT_MODE_THEME.token_analysis
  }
]

/** 注入到元素 :style 的 CSS 变量名（scoped 样式通过 var() 引用，色值仅来自 VALUE_CLAW_CHAT_MODE_THEME） */
export const VALUE_CLAW_CHAT_MODE_CSS_VAR = {
  hoverBorder: '--vc-mode-hover-border',
  activeBg: '--vc-mode-active-bg',
  activeBorder: '--vc-mode-active-border',
  activeColor: '--vc-mode-active-color',
  accent: '--vc-mode-accent'
} as const

export function getValueClawChatModeCssVars(mode: Mode): Record<string, string> {
  const theme = VALUE_CLAW_CHAT_MODE_THEME[mode]
  return {
    [VALUE_CLAW_CHAT_MODE_CSS_VAR.hoverBorder]: theme.hoverBorderColor,
    [VALUE_CLAW_CHAT_MODE_CSS_VAR.activeBg]: theme.activeBackground,
    [VALUE_CLAW_CHAT_MODE_CSS_VAR.activeBorder]: theme.activeBorderColor,
    [VALUE_CLAW_CHAT_MODE_CSS_VAR.activeColor]: theme.activeColor,
    [VALUE_CLAW_CHAT_MODE_CSS_VAR.accent]: theme.accentColor
  }
}

/** 选中 / 激活态：直接内联色值，无需额外 CSS class */
export function getValueClawChatModeActiveStyle(mode: Mode): Record<string, string> {
  const theme = VALUE_CLAW_CHAT_MODE_THEME[mode]
  return {
    background: theme.activeBackground,
    borderColor: theme.activeBorderColor,
    color: theme.activeColor
  }
}

/** 模式 accent 圆点等装饰 */
export function getValueClawChatModeAccentStyle(mode: Mode): Record<string, string> {
  return {
    background: VALUE_CLAW_CHAT_MODE_THEME[mode].accentColor
  }
}

export function getValueClawChatModeSvgIcon(mode: Mode): Icon {
  return VALUE_CLAW_CHAT_MODE_LIST.find(item => item.mode === mode)?.svgIcon
    ?? VALUE_CLAW_ANALYSIS_MODE_LIST.find(item => item.mode === mode)?.svgIcon
    ?? 'ContentStatistic'
}

export function getValueClawChatModeIconColor(mode: Mode): string {
  return VALUE_CLAW_CHAT_MODE_THEME[mode].accentColor
}

/** 仅 hover 边框变量（Intro 示例、Welcome chip 等） */
export function getValueClawChatModeHoverCssVars(mode: Mode): Record<string, string> {
  return {
    [VALUE_CLAW_CHAT_MODE_CSS_VAR.hoverBorder]: VALUE_CLAW_CHAT_MODE_THEME[mode].hoverBorderColor
  }
}

/** 侧栏模式 Tab：激活用 activeStyle，未激活仅注入 hover 变量 */
export function getValueClawChatModeTabStyle(mode: Mode, active: boolean): Record<string, string> {
  if (active)
    return getValueClawChatModeActiveStyle(mode)
  return getValueClawChatModeHoverCssVars(mode)
}
