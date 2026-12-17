import type { Mode } from '../types'
import { $t } from '@/utils'
import { VALUE_CLAW_CHAT_MODE_LIST } from '../chatConfig'

const MODE_LABEL_KEY: Record<Mode, {
  label: string
  shortTitle: string
  composePlaceholder: string
}> = {
  default: {
    label: 'modeDefaultLabel',
    shortTitle: 'modeDefaultShortTitle',
    composePlaceholder: 'composePlaceholderDefault'
  },
  strategy: {
    label: 'modeStrategyLabel',
    shortTitle: 'modeStrategyShortTitle',
    composePlaceholder: 'composePlaceholderStrategy'
  },
  job: {
    label: 'modeJobLabel',
    shortTitle: 'modeJobShortTitle',
    composePlaceholder: 'composePlaceholderJob'
  }
}

function fallbackModeText(mode: Mode, field: keyof typeof MODE_LABEL_KEY.default) {
  if (field === 'composePlaceholder')
    return $t('valueClaw.landingPlaceholder')
  if (mode === 'strategy')
    return 'Strategy'
  if (mode === 'job')
    return 'Job'
  return 'Default'
}

export function getValueClawModeI18n(mode: Mode, field: keyof typeof MODE_LABEL_KEY.default) {
  const key = MODE_LABEL_KEY[mode][field]
  const value = $t(`valueClaw.${key}`)
  return value === `valueClaw.${key}` ? fallbackModeText(mode, field) : value
}

export function getValueClawComposePlaceholder(mode: Mode) {
  return getValueClawModeI18n(mode, 'composePlaceholder')
}

export function useValueClawChatModeList() {
  return computed(() =>
    VALUE_CLAW_CHAT_MODE_LIST.map(item => ({
      ...item,
      label: getValueClawModeI18n(item.mode, 'label'),
      shortTitle: getValueClawModeI18n(item.mode, 'shortTitle')
    }))
  )
}
