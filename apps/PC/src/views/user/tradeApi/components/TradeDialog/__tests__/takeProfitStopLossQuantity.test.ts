// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import {
  calculatePartialTpslPercentFromSize,
  calculatePartialTpslSizeFromPercent,
  clampPartialTpslSizeToAvailable,
  isValidPartialTpslAvailable
} from '../takeProfitStopLossQuantity'

describe('takeProfitStopLossQuantity', () => {
  it('calculates partial TPSL size from percent and truncates by quantity precision', () => {
    expect(calculatePartialTpslSizeFromPercent({
      available: '0.0001',
      percent: 50,
      quantityPrecision: 5
    })).toBe('0.00005')
    expect(calculatePartialTpslSizeFromPercent({
      available: '0.00019',
      percent: 50,
      quantityPrecision: 4
    })).toBe('0')
  })

  it('calculates partial TPSL percent from size', () => {
    expect(calculatePartialTpslPercentFromSize({
      available: '0.0001',
      size: '0.00005'
    })).toBe('50')
  })

  it('clamps percent to the valid slider range', () => {
    expect(calculatePartialTpslSizeFromPercent({
      available: '1',
      percent: 120,
      quantityPrecision: 4
    })).toBe('1')
    expect(calculatePartialTpslPercentFromSize({
      available: '1',
      size: '2'
    })).toBe('100')
  })

  it('guards invalid available quantities', () => {
    expect(isValidPartialTpslAvailable('0')).toBe(false)
    expect(calculatePartialTpslSizeFromPercent({
      available: '',
      percent: 50,
      quantityPrecision: 4
    })).toBe('')
  })

  it('clamps manual size input to available quantity', () => {
    expect(clampPartialTpslSizeToAvailable({
      available: '0.0002',
      size: '1',
      quantityPrecision: 4
    })).toBe('0.0002')
    expect(clampPartialTpslSizeToAvailable({
      available: '0.0002',
      size: '0.00016',
      quantityPrecision: 4
    })).toBe('0.0001')
  })
})
