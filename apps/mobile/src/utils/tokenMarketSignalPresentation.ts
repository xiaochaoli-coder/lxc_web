import type { Icon } from '@/components/SvgIcon'
import { i18n } from '@/plugins/i18n'

export interface TokenMarketSignalPresentation {
  text: string
  textClass: string
  icon: Icon
  iconColor: string
}

export function getTokenMarketSignalPresentation(
  signal: string,
  semanticState500: {
    success: string
    error: string
    warning: string
  }
): TokenMarketSignalPresentation {
  const t = i18n.global.t
  void i18n.global.locale.value

  const normalized = String(signal ?? '').toUpperCase()
  if (normalized === 'BUY') {
    return {
      text: t('marketAnalysisDialog.tokenMarketSignalBuy'),
      textClass: 'color-state-success-500',
      icon: 'GraphArrowIncrease',
      iconColor: semanticState500.success
    }
  }
  if (normalized === 'SELL') {
    return {
      text: t('marketAnalysisDialog.tokenMarketSignalSell'),
      textClass: 'color-state-error-500',
      icon: 'GraphArrowDecrease',
      iconColor: semanticState500.error
    }
  }
  return {
    text: t('marketAnalysisDialog.tokenMarketSignalHold'),
    textClass: 'color-state-warning-500',
    icon: 'Oscillation',
    iconColor: semanticState500.warning
  }
}
