import type { FuturesTokenPositionItem } from '@valulu/api/tradeApi'
import { $b } from '@/utils'

export type PnlTone = 'profit' | 'loss' | 'neutral'

function hasValidNumericValue(value: string | number | null | undefined) {
  if (value === null || value === undefined || value === '')
    return false

  return !$b(value).isNaN()
}

export function getPnlTone(value: string | null | undefined): PnlTone {
  if (!hasValidNumericValue(value))
    return 'neutral'

  const compared = $b(value).comparedTo(0)
  if (compared > 0)
    return 'profit'
  if (compared < 0)
    return 'loss'
  return 'neutral'
}

export function getPnlClassName(tone: PnlTone) {
  if (tone === 'profit')
    return 'color-state-success-500'
  if (tone === 'loss')
    return 'color-state-error-500'
  return 'color-text-950'
}

export function formatPositionSize(position: FuturesTokenPositionItem) {
  if (!hasValidNumericValue(position.total) || !hasValidNumericValue(position.positionValueUsdt))
    return '--'

  return `${$b(position.total).toFormat(4)} ≈ ${$b(position.positionValueUsdt).toFormat(4)} USDT`
}

/** 简洁视图持仓首行：数量 + 标的，如 `7.6400 ETH` */
export function formatPositionSizeAmount(
  position: FuturesTokenPositionItem,
  baseSymbol?: string
) {
  if (!hasValidNumericValue(position.total))
    return '--'

  const amount = $b(position.total).toFormat(4)
  const symbol = baseSymbol?.trim()
  return symbol ? `${amount} ${symbol}` : amount
}

/** 简洁视图持仓次行：约等于估值，如 `≈ 3,759.3600 USDT` */
export function formatPositionSizeApproxValue(position: FuturesTokenPositionItem) {
  if (!hasValidNumericValue(position.positionValueUsdt))
    return '--'

  return `≈ ${$b(position.positionValueUsdt).toFormat(4)} USDT`
}

export function formatUsdtAmount(value: string | null | undefined, fractionDigits = 4) {
  if (!hasValidNumericValue(value))
    return '--'

  return `${$b(value).toFormat(fractionDigits)} USDT`
}

export function formatPrice(value: string | null | undefined) {
  if (!hasValidNumericValue(value))
    return '--'

  return $b(value).toPrice({ ellipsis: false, validNumber: 2 })
}

export function formatPercentRate(value: string | null | undefined) {
  if (!hasValidNumericValue(value))
    return '--'

  return `${$b(value).times(100).toFormat(2)}%`
}

export function formatRoi(value: string | null | undefined) {
  return formatPercentRate(value)
}

export function formatEntrustedAvailable(position: FuturesTokenPositionItem) {
  if (!hasValidNumericValue(position.entrusted) || !hasValidNumericValue(position.available))
    return '--'

  return `${$b(position.entrusted).toFormat(4)} / ${$b(position.available).toFormat(4)}`
}

export function formatTakeProfitStopLoss(
  takeProfit: string | null | undefined,
  stopLoss: string | null | undefined
) {
  const takeProfitText = formatPrice(takeProfit)
  const stopLossText = formatPrice(stopLoss)
  if (takeProfitText === '--' && stopLossText === '--')
    return '--'

  return `${takeProfitText} / ${stopLossText}`
}

export function formatSignedPnlUsdt(value: string | null | undefined) {
  if (!hasValidNumericValue(value))
    return '--'

  const tone = getPnlTone(value)
  const prefix = tone === 'profit' ? '+' : tone === 'loss' ? '-' : ''
  const display = tone === 'neutral'
    ? $b(value).toFormat(4)
    : `${prefix}${$b(value).abs().toFormat(4)}`

  return `${display} USDT`
}

/** 简洁视图：未实现盈亏 + 回报率，如 `+12.0000 USDT (1.23%)` */
export function formatUnrealizedPnlWithRoi(
  unrealizedPnl: string | null | undefined,
  roi: string | null | undefined
) {
  const pnlText = formatSignedPnlUsdt(unrealizedPnl)
  const roiText = formatRoi(roi)
  if (pnlText === '--' && roiText === '--')
    return '--'
  if (roiText === '--')
    return pnlText
  if (pnlText === '--')
    return roiText
  return `${pnlText} (${roiText})`
}
