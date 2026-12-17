import type { ValueClawChatModeConfig, ValueClawChatSessionTypeConfig } from '../config'
import type { AnalysisMode, ChatMode, Mode, SessionType } from '../types'
import { $t } from '@/utils'
import { VALUE_CLAW_ANALYSIS_MODE_LIST, VALUE_CLAW_CHAT_MODE_LIST, VALUE_CLAW_CHAT_SESSION_TYPE_LIST } from '../config'

export type ValueClawChatLocalizedModeConfig<TMode extends Mode = Mode> = Omit<ValueClawChatModeConfig, 'mode'> & {
  mode: TMode
  label: string
  tagLabel: string
  shortTitle: string
}

type ModeLabelField = 'label' | 'tagLabel' | 'shortTitle'

const MODE_LABEL_KEY: Record<Mode, Record<ModeLabelField, string>> = {
  default: {
    label: 'modeDefaultLabel',
    tagLabel: 'modeDefaultTag',
    shortTitle: 'modeDefaultShort'
  },
  strategy: {
    label: 'modeStrategyLabel',
    tagLabel: 'modeStrategyTag',
    shortTitle: 'modeStrategyShort'
  },
  job: {
    label: 'modeJobLabel',
    tagLabel: 'modeJobTag',
    shortTitle: 'modeJobShort'
  },
  interpretation: {
    label: 'modeInterpretationLabel',
    tagLabel: 'modeInterpretationTag',
    shortTitle: 'modeInterpretationShort'
  },
  token_analysis: {
    label: 'modeTokenAnalysisLabel',
    tagLabel: 'modeTokenAnalysisTag',
    shortTitle: 'modeTokenAnalysisShort'
  }
}

const ANALYSIS_MODE_LABEL_KEY: Partial<Record<Mode, Record<ModeLabelField, string>>> = {
  strategy: {
    label: 'modeAnalysisStrategyLabel',
    tagLabel: 'modeAnalysisStrategyTag',
    shortTitle: 'modeAnalysisStrategyShort'
  }
}

const COMPOSE_PLACEHOLDER_KEY: Record<Mode, string> = {
  default: 'composePlaceholderDefault',
  strategy: 'composePlaceholderStrategy',
  job: 'composePlaceholderJob',
  interpretation: 'composePlaceholderDefault',
  token_analysis: 'composePlaceholderDefault'
}

const SESSION_TYPE_LABEL_KEY: Record<SessionType, string> = {
  chat: 'sessionTypeChat',
  analysis: 'sessionTypeAnalysis'
}

export function getValueClawModeI18n(mode: Mode, field: ModeLabelField, sessionType?: SessionType | null): string {
  const key = sessionType === 'analysis'
    ? ANALYSIS_MODE_LABEL_KEY[mode]?.[field] ?? MODE_LABEL_KEY[mode][field]
    : MODE_LABEL_KEY[mode][field]
  return $t(`valueClaw.${key}`)
}

export function getValueClawComposePlaceholder(mode: Mode | null): string {
  const targetMode = mode ?? 'default'
  return $t(`valueClaw.${COMPOSE_PLACEHOLDER_KEY[targetMode]}`)
}

export function getValueClawSessionTypeI18n(type: SessionType): string {
  return $t(`valueClaw.${SESSION_TYPE_LABEL_KEY[type]}`)
}

export function useValueClawChatModeList() {
  return computed((): Array<ValueClawChatLocalizedModeConfig<ChatMode>> =>
    VALUE_CLAW_CHAT_MODE_LIST.map(item => ({
      ...item,
      label: getValueClawModeI18n(item.mode, 'label'),
      tagLabel: getValueClawModeI18n(item.mode, 'tagLabel'),
      shortTitle: getValueClawModeI18n(item.mode, 'shortTitle')
    }))
  )
}

export function useValueClawAnalysisModeList() {
  return computed((): Array<ValueClawChatLocalizedModeConfig<AnalysisMode>> =>
    VALUE_CLAW_ANALYSIS_MODE_LIST.map(item => ({
      ...item,
      label: getValueClawModeI18n(item.mode, 'label', 'analysis'),
      tagLabel: getValueClawModeI18n(item.mode, 'tagLabel', 'analysis'),
      shortTitle: getValueClawModeI18n(item.mode, 'shortTitle', 'analysis')
    }))
  )
}

export function useValueClawSessionTypeList() {
  return computed((): Array<ValueClawChatSessionTypeConfig & { label: string }> =>
    VALUE_CLAW_CHAT_SESSION_TYPE_LIST.map(item => ({
      ...item,
      label: getValueClawSessionTypeI18n(item.type)
    }))
  )
}
