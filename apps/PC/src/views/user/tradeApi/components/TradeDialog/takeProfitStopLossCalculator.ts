import { $b } from '@/utils'
import { roundTradeDialogValue } from './config'

export type TakeProfitStopLossSide = 'long' | 'short'
export type TakeProfitStopLossField = 'takeProfit' | 'stopLoss'

export interface TakeProfitStopLossCalculationParams {
  field: TakeProfitStopLossField
  side: TakeProfitStopLossSide
  referencePrice: string
  leverage?: string | number
}

export interface CalculateTpslPriceFromProfitRateParams extends TakeProfitStopLossCalculationParams {
  profitRate: string | number
  pricePrecision: number
  allowZeroPrice?: boolean
}

export interface CalculateTpslProfitRateFromPriceParams extends TakeProfitStopLossCalculationParams {
  triggerPrice: string
}

export interface CalculateTpslEstimatedProfitParams {
  side: TakeProfitStopLossSide
  referencePrice: string
  triggerPrice: string
  quantity: string
  leverage?: string | number
  allowZeroTriggerPrice?: boolean
}

export function isValidTpslReferencePrice(referencePrice: string) {
  if (!referencePrice)
    return false

  const refBn = $b(referencePrice)
  return !refBn.isNaN() && refBn.gt(0)
}

export function isValidTpslTriggerPrice(triggerPrice: string) {
  if (!triggerPrice)
    return false

  const triggerBn = $b(triggerPrice)
  return !triggerBn.isNaN() && triggerBn.gt(0)
}

function resolveTpslLeverage(leverage: string | number | undefined) {
  const leverageBn = $b(leverage ?? 1)
  return leverageBn.isNaN() || leverageBn.lte(0) ? $b(1) : leverageBn
}

export function isValidTpslTriggerDirection(params: CalculateTpslProfitRateFromPriceParams) {
  if (!isValidTpslReferencePrice(params.referencePrice) || !isValidTpslTriggerPrice(params.triggerPrice))
    return false

  const triggerPriceBn = $b(params.triggerPrice)
  const referencePriceBn = $b(params.referencePrice)

  if (params.field === 'takeProfit')
    return params.side === 'long' ? triggerPriceBn.gt(referencePriceBn) : triggerPriceBn.lt(referencePriceBn)

  return params.side === 'long' ? triggerPriceBn.lt(referencePriceBn) : triggerPriceBn.gt(referencePriceBn)
}

export function calculateTpslProfitRateFromPrice(params: CalculateTpslProfitRateFromPriceParams) {
  if (!isValidTpslTriggerDirection(params))
    return ''

  const profitRateBn = $b(params.triggerPrice)
    .minus(params.referencePrice)
    .abs()
    .div(params.referencePrice)
    .times(100)
    .times(resolveTpslLeverage(params.leverage))
    .decimalPlaces(0, 4)

  if (profitRateBn.isNaN() || profitRateBn.lt(0))
    return ''

  return profitRateBn.toFixed(0)
}

export function calculateTpslPriceFromProfitRate(params: CalculateTpslPriceFromProfitRateParams) {
  if (!isValidTpslReferencePrice(params.referencePrice) || params.profitRate === '' || $b(params.profitRate).isNaN() || $b(params.profitRate).lt(0))
    return ''

  const profitRateRatioBn = $b(params.profitRate)
    .div(100)
    .div(resolveTpslLeverage(params.leverage))
  const referencePriceBn = $b(params.referencePrice)
  const nextPriceBn = params.field === 'takeProfit'
    ? params.side === 'long'
      ? referencePriceBn.times($b(1).plus(profitRateRatioBn))
      : referencePriceBn.times($b(1).minus(profitRateRatioBn))
    : params.side === 'long'
      ? referencePriceBn.times($b(1).minus(profitRateRatioBn))
      : referencePriceBn.times($b(1).plus(profitRateRatioBn))

  if (nextPriceBn.isNaN() || nextPriceBn.lt(0) || (nextPriceBn.eq(0) && !params.allowZeroPrice))
    return ''

  return roundTradeDialogValue(nextPriceBn.toString(), params.pricePrecision)
}

export function calculateTpslEstimatedProfit(params: CalculateTpslEstimatedProfitParams) {
  const isZeroTriggerPrice = params.allowZeroTriggerPrice
    && params.triggerPrice !== ''
    && $b(params.triggerPrice).eq(0)

  if (!isValidTpslReferencePrice(params.referencePrice)
    || (!isValidTpslTriggerPrice(params.triggerPrice) && !isZeroTriggerPrice)
    || !params.quantity
  ) {
    return null
  }

  const quantityBn = $b(params.quantity)
  if (quantityBn.isNaN() || quantityBn.lt(0))
    return null

  const direction = params.side === 'long' ? 1 : -1
  const referencePriceBn = $b(params.referencePrice)
  const priceDeltaBn = $b(params.triggerPrice).minus(referencePriceBn)
  const pnlBn = priceDeltaBn.times(quantityBn).times(direction)
  const profitRateBn = priceDeltaBn
    .div(referencePriceBn)
    .times(100)
    .times(resolveTpslLeverage(params.leverage))
    .times(direction)

  if (pnlBn.isNaN() || profitRateBn.isNaN())
    return null

  return {
    pnl: pnlBn.toString(),
    profitRate: profitRateBn.toString()
  }
}
