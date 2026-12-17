import { $b } from '@/utils'

export type TpslPrecision = number | null | undefined

export interface TpslPrecisionValidationResult {
  type: 'missing' | 'exceeded'
  precision?: number
}

export interface TpslAvailableSizeValidationResult {
  type: 'invalid' | 'exceeded'
}

export function normalizePositionTpslPrecision(precision: TpslPrecision) {
  if (precision === null || precision === undefined || !Number.isFinite(precision) || precision < 0)
    return null

  return Math.floor(precision)
}

export function getTpslDecimalPlaces(value: string) {
  const decimal = value.split('.')[1]?.replace(/0+$/, '')
  return decimal?.length ?? 0
}

export function validateTpslValuePrecision(value: string, precision: TpslPrecision): true | TpslPrecisionValidationResult {
  if (!value)
    return true

  const normalizedPrecision = normalizePositionTpslPrecision(precision)
  if (normalizedPrecision === null)
    return { type: 'missing' }

  if (getTpslDecimalPlaces(value) > normalizedPrecision) {
    return {
      type: 'exceeded',
      precision: normalizedPrecision
    }
  }

  return true
}

export function validateTpslSizeWithinAvailable(size: string, available: string | null | undefined): true | TpslAvailableSizeValidationResult {
  if (!size)
    return true

  const sizeBn = $b(size)
  if (sizeBn.isNaN() || sizeBn.lte(0))
    return { type: 'invalid' }

  const availableBn = $b(available || '')
  if (availableBn.isNaN() || availableBn.lte(0) || sizeBn.gt(availableBn))
    return { type: 'exceeded' }

  return true
}
