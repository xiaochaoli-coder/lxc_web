// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import {
  normalizePositionTpslPrecision,
  validateTpslSizeWithinAvailable,
  validateTpslValuePrecision
} from '../contractPositionTpslPrecision'

describe('contractPositionTpslPrecision', () => {
  it('treats zero precision as integer-only precision', () => {
    expect(validateTpslValuePrecision('123', 0)).toBe(true)
    expect(validateTpslValuePrecision('123.1', 0)).toEqual({
      type: 'exceeded',
      precision: 0
    })
  })

  it('validates quantity precision decimal places', () => {
    expect(validateTpslValuePrecision('0.001', 3)).toBe(true)
    expect(validateTpslValuePrecision('0.0001', 3)).toEqual({
      type: 'exceeded',
      precision: 3
    })
  })

  it('reports missing precision instead of guessing a fallback', () => {
    expect(validateTpslValuePrecision('123', null)).toEqual({ type: 'missing' })
    expect(validateTpslValuePrecision('123', undefined)).toEqual({ type: 'missing' })
  })

  it('does not report missing precision for empty values before required validation runs', () => {
    expect(validateTpslValuePrecision('', null)).toBe(true)
  })

  it('normalizes valid precision values and rejects invalid values', () => {
    expect(normalizePositionTpslPrecision(2.8)).toBe(2)
    expect(normalizePositionTpslPrecision(-1)).toBeNull()
    expect(normalizePositionTpslPrecision(Number.NaN)).toBeNull()
  })

  it('validates partial TPSL size against closeable position quantity', () => {
    expect(validateTpslSizeWithinAvailable('0.0002', '0.0002')).toBe(true)
    expect(validateTpslSizeWithinAvailable('0.0003', '0.0002')).toEqual({ type: 'exceeded' })
    expect(validateTpslSizeWithinAvailable('0', '0.0002')).toEqual({ type: 'invalid' })
  })
})
