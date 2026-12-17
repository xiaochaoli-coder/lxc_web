// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { TRADE_DIALOG_LEVERAGE_MARKS } from '../config'
import {
  buildTradeDialogLeverageMarks,
  resolveContractSubmitQuantity,
  resolveTradePasswordTokenExpiresAt
} from '../tradeDialogHelpers'

function normalizeExpectedMarks(markCandidates: number[], minLever: number, maxLever: number) {
  return [...new Set(
    markCandidates.filter(mark => mark >= minLever && mark <= maxLever)
  )].sort((left, right) => left - right)
}

describe('buildTradeDialogLeverageMarks', () => {
  it('filters dense tier leverage marks for display', () => {
    expect(buildTradeDialogLeverageMarks(1, 20, [1, 2, 3, 4, 5, 6, 7, 8, 10, 20]))
      .toEqual([1, 5, 10, 20])
  })

  it('keeps the max leverage boundary when tiers do not contain it', () => {
    expect(buildTradeDialogLeverageMarks(1, 150, [1, 2, 3, 4, 5, 6, 7, 8, 10, 20]))
      .toEqual([1, 5, 10, 20, 150])
  })

  it('keeps fallback marks unchanged without tier leverage marks', () => {
    expect(buildTradeDialogLeverageMarks(1, 150))
      .toEqual(normalizeExpectedMarks([1, ...TRADE_DIALOG_LEVERAGE_MARKS, 150], 1, 150))
  })

  it('normalizes string, duplicate, and out-of-range tier leverage marks', () => {
    expect(buildTradeDialogLeverageMarks(1, 20, ['1', '5', '5', '10', '100', null, void 0]))
      .toEqual([1, 5, 10, 20])
  })
})

describe('resolveContractSubmitQuantity', () => {
  it('keeps manual quantity input even when reference price is temporarily empty', () => {
    expect(resolveContractSubmitQuantity({
      amountUnit: 'quantity',
      amountInputMode: 'manual',
      quantity: '0.00012345',
      contractCost: '',
      contractValue: '',
      referencePrice: '',
      feeRate: '',
      quantityPrecision: 4,
      pricePrecision: 2
    })).toBe('0.0001')
  })

  it('requires reference price when converting manual value input to quantity', () => {
    expect(resolveContractSubmitQuantity({
      amountUnit: 'value',
      amountInputMode: 'manual',
      quantity: '',
      contractCost: '',
      contractValue: '100',
      referencePrice: '',
      feeRate: '',
      quantityPrecision: 4,
      pricePrecision: 2
    })).toBe('')
  })
})

describe('resolveTradePasswordTokenExpiresAt', () => {
  it('uses the API expireSeconds value when caching a password token', () => {
    const currentTime = Date.now()
    expect(resolveTradePasswordTokenExpiresAt({
      token: 'token',
      expireSeconds: '300'
    })).toBeGreaterThanOrEqual(currentTime + 300_000)
  })

  it('converts a Unix timestamp in seconds to milliseconds', () => {
    expect(resolveTradePasswordTokenExpiresAt({
      tradePasswordToken: 'token',
      expireAt: '1'
    })).toBe(1000)
  })
})
