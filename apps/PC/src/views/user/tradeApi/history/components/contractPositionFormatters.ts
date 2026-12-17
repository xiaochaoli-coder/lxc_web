import type { FuturesTokenPositionItem } from '@valulu/api/tradeApi'
import { $b } from '@/utils'

export type PnlTone = 'profit' | 'loss' | 'neutral'

export function getPnlTone(value: string | null | undefined): PnlTone {
  if (value === null || value === undefined || value === '')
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
  const total = $b(position.total).toFormat(4)
  const valueUsdt = $b(position.positionValueUsdt).toFormat(4)
  return `${total} ≈ ${valueUsdt} USDT`
}

export function formatUsdtAmount(value: string | null | undefined, fractionDigits = 4) {
  if (value === null || value === undefined || value === '')
    return '--'

  return `${$b(value).toFormat(fractionDigits)} USDT`
}

export function formatPrice(value: string | null | undefined) {
  if (value === null || value === undefined || value === '')
    return '--'

  return $b(value).toPrice({ ellipsis: false, validNumber: 2 })
}

export function formatPercentRate(value: string | null | undefined) {
  if (value === null || value === undefined || value === '')
    return '--'

  return `${$b(value).times(100).toFormat(2)}%`
}

export function formatRoi(value: string | null | undefined) {
  return formatPercentRate(value)
}

export function formatEntrustedAvailable(position: FuturesTokenPositionItem) {
  return `${$b(position.entrusted).toFormat(4)} / ${$b(position.available).toFormat(4)}`
}

export function formatSignedPnlUsdt(value: string | null | undefined) {
  if (value === null || value === undefined || value === '')
    return '--'

  const tone = getPnlTone(value)
  const prefix = tone === 'profit' ? '+' : tone === 'loss' ? '-' : ''
  const display = tone === 'neutral'
    ? $b(value).toFormat(4)
    : `${prefix}${$b(value).abs().toFormat(4)}`

  return `${display} USDT`
}
