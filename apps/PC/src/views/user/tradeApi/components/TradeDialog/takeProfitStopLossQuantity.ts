import { $b } from '@/utils'
import { truncateTradeDialogValue } from './config'

export interface CalculatePartialTpslSizeFromPercentParams {
  available: string
  percent: string | number
  quantityPrecision: number
}

export interface CalculatePartialTpslPercentFromSizeParams {
  available: string
  size: string
}

export interface ClampPartialTpslSizeToAvailableParams {
  available: string
  size: string
  quantityPrecision: number
}

function clampPercent(value: number) {
  return Math.min(100, Math.max(0, value))
}

export function isValidPartialTpslAvailable(available: string) {
  if (!available)
    return false

  const availableBn = $b(available)
  return !availableBn.isNaN() && availableBn.gt(0)
}

export function calculatePartialTpslSizeFromPercent(params: CalculatePartialTpslSizeFromPercentParams) {
  if (!isValidPartialTpslAvailable(params.available) || params.percent === '' || $b(params.percent).isNaN())
    return ''

  const percent = clampPercent($b(params.percent).toNumber())
  return truncateTradeDialogValue($b(params.available).times(percent).div(100), params.quantityPrecision)
}

export function calculatePartialTpslPercentFromSize(params: CalculatePartialTpslPercentFromSizeParams) {
  if (!isValidPartialTpslAvailable(params.available) || !params.size || $b(params.size).isNaN())
    return ''

  const percentBn = $b(params.size)
    .div(params.available)
    .times(100)
    .decimalPlaces(0, 4)

  if (percentBn.isNaN() || percentBn.lt(0))
    return ''

  return `${clampPercent(percentBn.toNumber())}`
}

export function clampPartialTpslSizeToAvailable(params: ClampPartialTpslSizeToAvailableParams) {
  if (!params.size)
    return ''

  const sizeBn = $b(params.size)
  if (sizeBn.isNaN())
    return ''

  if (sizeBn.lte(0))
    return '0'

  const truncatedSize = truncateTradeDialogValue(sizeBn, params.quantityPrecision)
  if (!isValidPartialTpslAvailable(params.available))
    return truncatedSize

  const availableBn = $b(params.available)
  if ($b(truncatedSize).gt(availableBn))
    return truncateTradeDialogValue(availableBn, params.quantityPrecision)

  return truncatedSize
}
