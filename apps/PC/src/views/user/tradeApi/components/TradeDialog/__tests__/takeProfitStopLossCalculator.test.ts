// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import {
  calculateTpslEstimatedProfit,
  calculateTpslPriceFromProfitRate,
  calculateTpslProfitRateFromPrice,
  isValidTpslTriggerDirection
} from '../takeProfitStopLossCalculator'

describe('takeProfitStopLossCalculator', () => {
  it('calculates long take-profit and stop-loss prices from profit rate', () => {
    expect(calculateTpslPriceFromProfitRate({
      field: 'takeProfit',
      side: 'long',
      referencePrice: '100',
      profitRate: '10',
      pricePrecision: 2
    })).toBe('110')
    expect(calculateTpslPriceFromProfitRate({
      field: 'stopLoss',
      side: 'long',
      referencePrice: '100',
      profitRate: '10',
      pricePrecision: 2
    })).toBe('90')
  })

  it('calculates short take-profit and stop-loss prices from profit rate', () => {
    expect(calculateTpslPriceFromProfitRate({
      field: 'takeProfit',
      side: 'short',
      referencePrice: '100',
      profitRate: '10',
      pricePrecision: 2
    })).toBe('90')
    expect(calculateTpslPriceFromProfitRate({
      field: 'stopLoss',
      side: 'short',
      referencePrice: '100',
      profitRate: '10',
      pricePrecision: 2
    })).toBe('110')
  })

  it('calculates profit rate from trigger price', () => {
    expect(calculateTpslProfitRateFromPrice({
      field: 'takeProfit',
      side: 'long',
      referencePrice: '100',
      triggerPrice: '125'
    })).toBe('25')
    expect(calculateTpslProfitRateFromPrice({
      field: 'stopLoss',
      side: 'short',
      referencePrice: '100',
      triggerPrice: '150'
    })).toBe('50')
  })

  it('includes leverage when converting between profit rate and trigger price', () => {
    expect(calculateTpslPriceFromProfitRate({
      field: 'takeProfit',
      side: 'long',
      referencePrice: '100',
      leverage: 10,
      profitRate: '50',
      pricePrecision: 2
    })).toBe('105')
    expect(calculateTpslPriceFromProfitRate({
      field: 'stopLoss',
      side: 'short',
      referencePrice: '100',
      leverage: 10,
      profitRate: '50',
      pricePrecision: 2
    })).toBe('105')
    expect(calculateTpslProfitRateFromPrice({
      field: 'takeProfit',
      side: 'short',
      referencePrice: '100',
      leverage: 10,
      triggerPrice: '95'
    })).toBe('50')
  })

  it('calculates signed estimated PnL and profit rate for leveraged positions', () => {
    expect(calculateTpslEstimatedProfit({
      side: 'long',
      referencePrice: '68000',
      triggerPrice: '68624.3',
      quantity: '0.0002',
      leverage: 10
    })).toEqual({
      pnl: '0.12486',
      profitRate: '9.18088235294117647'
    })
    expect(calculateTpslEstimatedProfit({
      side: 'short',
      referencePrice: '68000',
      triggerPrice: '68624.3',
      quantity: '0.0002',
      leverage: 10
    })).toEqual({
      pnl: '-0.12486',
      profitRate: '-9.18088235294117647'
    })
  })

  it('calculates stop-loss estimates for a permitted zero trigger price', () => {
    expect(calculateTpslEstimatedProfit({
      side: 'long',
      referencePrice: '100',
      triggerPrice: '0',
      quantity: '2',
      leverage: 1,
      allowZeroTriggerPrice: true
    })).toEqual({
      pnl: '-200',
      profitRate: '-100'
    })
  })

  it('returns empty values for invalid inputs or invalid direction', () => {
    expect(calculateTpslPriceFromProfitRate({
      field: 'takeProfit',
      side: 'long',
      referencePrice: '',
      profitRate: '10',
      pricePrecision: 2
    })).toBe('')
    expect(calculateTpslProfitRateFromPrice({
      field: 'takeProfit',
      side: 'long',
      referencePrice: '100',
      triggerPrice: '90'
    })).toBe('')
    expect(isValidTpslTriggerDirection({
      field: 'stopLoss',
      side: 'short',
      referencePrice: '100',
      triggerPrice: '90'
    })).toBe(false)
  })

  it('handles profit rate boundaries', () => {
    expect(calculateTpslPriceFromProfitRate({
      field: 'takeProfit',
      side: 'long',
      referencePrice: '100',
      profitRate: '0',
      pricePrecision: 2
    })).toBe('100')
    expect(calculateTpslPriceFromProfitRate({
      field: 'takeProfit',
      side: 'long',
      referencePrice: '100',
      profitRate: '200',
      pricePrecision: 2
    })).toBe('300')
  })

  it('returns zero when the caller allows a zero stop-loss price', () => {
    expect(calculateTpslPriceFromProfitRate({
      field: 'stopLoss',
      side: 'long',
      referencePrice: '100',
      leverage: 1,
      profitRate: '100',
      pricePrecision: 2,
      allowZeroPrice: true
    })).toBe('0')
  })
})
