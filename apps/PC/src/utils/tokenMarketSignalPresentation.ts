import type { Icon } from '@/components/SvgIcon'
import { i18n } from '@/plugins/i18n'

export interface TokenMarketSignalPresentation {
  text: string
  textClass: string
  icon: Icon
  iconColor: string
}

/** 与大盘分析弹窗时间轴信号样式一致（简中 利多/利空/震荡；英文与 AI 选币 route.Long / route.Short 一致）；文案见 marketAnalysisDialog.tokenMarketSignal */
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
  if (normalized === 'BUY' || normalized === 'LONG') {
    return {
      text: t('marketAnalysisDialog.tokenMarketSignalBuy'),
      textClass: 'color-state-success-500',
      icon: 'GraphArrowIncrease',
      iconColor: semanticState500.success
    }
  }
  if (normalized === 'SELL' || normalized === 'SHORT') {
    return {
      text: t('marketAnalysisDialog.tokenMarketSignalSell'),
      textClass: 'color-state-error-500',
      icon: 'GraphArrowDecrease',
      iconColor: semanticState500.error
    }
  }
  if (normalized === 'HOLD' || normalized === 'SIDEWAYS') {
    return {
      text: t('marketAnalysisDialog.tokenMarketSignalHold'),
      textClass: 'color-state-warning-500',
      icon: 'Oscillation',
      iconColor: semanticState500.warning
    }
  }
  return {
    text: t('marketAnalysisDialog.tokenMarketSignalHold'),
    textClass: 'color-state-warning-500',
    icon: 'Oscillation',
    iconColor: semanticState500.warning
  }
}
