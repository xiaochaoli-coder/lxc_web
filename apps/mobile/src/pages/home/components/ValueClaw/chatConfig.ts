import type { Icon } from '@valulu/svg-library'
import type { Mode } from './types'

export { ValueClawApiMode } from '@valulu/api/valueClaw'
export type { ValueClawApiModeValue } from '@valulu/api/valueClaw'

export const VALUE_CLAW_CHAT_SIDEBAR_WIDTH_RPX = 600
export const VALUE_CLAW_CHAT_MAIN_COLUMN_MAX_WIDTH_RPX = 1920
export const VALUE_CLAW_CHAT_HEADER_MIN_HEIGHT_RPX = 104
export const VALUE_CLAW_CHAT_INTRO_PRESET_QUESTION_LIMIT = 3
export const VALUE_CLAW_CHAT_INPUT_MAX_LENGTH = 10_000
export const VALUE_CLAW_SESSION_TITLE_MAX = 100

export interface ValueClawChatModeTheme {
  hoverBorderColor: string
  activeBackground: string
  activeBorderColor: string
  activeColor: string
  accentColor: string
}

export interface ValueClawChatModeConfig {
  mode: Mode
  svgIcon: Icon
  theme: ValueClawChatModeTheme
}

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
  }
}

export const VALUE_CLAW_CHAT_MODE_LIST: ValueClawChatModeConfig[] = [
  {
    mode: 'default',
    svgIcon: 'ContentStatistic',
    theme: VALUE_CLAW_CHAT_MODE_THEME.default
  },
  {
    mode: 'strategy',
    svgIcon: 'DecentWorkAndEconomicGrowth',
    theme: VALUE_CLAW_CHAT_MODE_THEME.strategy
  },
  {
    mode: 'job',
    svgIcon: 'TimeSet2',
    theme: VALUE_CLAW_CHAT_MODE_THEME.job
  }
]

export const VALUE_CLAW_CHAT_MODE_CSS_VAR = {
  hoverBorder: '--vc-mode-hover-border',
  activeBg: '--vc-mode-active-bg',
  activeBorder: '--vc-mode-active-border',
  activeColor: '--vc-mode-active-color',
  accent: '--vc-mode-accent'
} as const

export function getValueClawChatModeActiveStyle(mode: Mode): Record<string, string> {
  const theme = VALUE_CLAW_CHAT_MODE_THEME[mode]
  return {
    background: theme.activeBackground,
    borderColor: theme.activeBorderColor,
    color: theme.activeColor
  }
}

export function getValueClawChatModeHoverCssVars(mode: Mode): Record<string, string> {
  return {
    [VALUE_CLAW_CHAT_MODE_CSS_VAR.hoverBorder]: VALUE_CLAW_CHAT_MODE_THEME[mode].hoverBorderColor
  }
}

export function getValueClawChatModeTabStyle(mode: Mode, active: boolean): Record<string, string> {
  if (active)
    return getValueClawChatModeActiveStyle(mode)
  return getValueClawChatModeHoverCssVars(mode)
}

export function getValueClawChatModeSvgIcon(mode: Mode): Icon {
  return VALUE_CLAW_CHAT_MODE_LIST.find(item => item.mode === mode)?.svgIcon ?? 'ContentStatistic'
}
