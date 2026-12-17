import type { FuturesMaxOpenAvailableResult, FuturesPositionItem } from '@valulu/api/tradeOrder'
import { $b, $t } from '@/utils'

export type FuturesOrderUnitMode = 'quantity' | 'cost' | 'value'
export type FuturesOrderType = 'limit' | 'market'
export type FuturesPositionMode = 'open' | 'close'

export interface FuturesOrderUnitRules {
  minTradeAmount: string
  minTradeUsdt: string
  quantityPrecision: number
  pricePrecision: number
}

export interface FuturesOrderUnitInput {
  amount: string
  percent?: number
  sliderValue: number
}

export interface FuturesOrderUnitFormState {
  quantity: FuturesOrderUnitInput
  cost: FuturesOrderUnitInput
  value: FuturesOrderUnitInput
}

export interface FuturesOrderUnitOption {
  mode: FuturesOrderUnitMode
  title: string
  description: string
}

export interface FuturesAvailabilityDisplay {
  long: string
  short: string
  longDisplay: string
  shortDisplay: string
}

export interface FuturesStatsValues {
  longSubmitQuantity: string
  shortSubmitQuantity: string
  longEstimateQuantity: string
  shortEstimateQuantity: string
  longQuantity: string
  shortQuantity: string
  longValue: string
  shortValue: string
  longCost: string
  shortCost: string
}

export interface FuturesStatsInput {
  orderUnitMode: FuturesOrderUnitMode
  positionMode: FuturesPositionMode
  orderType: FuturesOrderType
  input: FuturesOrderUnitInput
  currentPrice: string
  inputPrice: string
  quantityPrecision: number
  pricePrecision: number
  leverage: number
  openCostUpRatio?: string | null
  feeRateUpRatio?: string | null
  makerFeeRate?: string | null
  takerFeeRate?: string | null
  longMaxOpen: string | null
  shortMaxOpen: string | null
  longAvailable: string | null
  shortAvailable: string | null
}

interface FuturesSidePrices {
  long: string
  short: string
  reference: string
}

function emptyStats(): FuturesStatsValues {
  return {
    longSubmitQuantity: '',
    shortSubmitQuantity: '',
    longEstimateQuantity: '',
    shortEstimateQuantity: '',
    longQuantity: '--',
    shortQuantity: '--',
    longValue: '--',
    shortValue: '--',
    longCost: '--',
    shortCost: '--'
  }
}

export function createFuturesOrderUnitInput(): FuturesOrderUnitInput {
  return { amount: '', sliderValue: 0 }
}

export function createFuturesOrderUnitFormState(): FuturesOrderUnitFormState {
  return {
    quantity: createFuturesOrderUnitInput(),
    cost: createFuturesOrderUnitInput(),
    value: createFuturesOrderUnitInput()
  }
}

export function getFuturesOrderUnitOptions(baseCoin: string, quoteCoin: string): FuturesOrderUnitOption[] {
  const symbol = baseCoin || '--'
  const coin = quoteCoin || '--'
  return [
    {
      mode: 'quantity',
      title: $t('user.tradeDialogContractUnitQuantity', { symbol }),
      description: $t('user.tradeDialogContractUnitQuantityDesc', { symbol })
    },
    {
      mode: 'cost',
      title: $t('user.tradeDialogContractUnitCost', { coin }),
      description: $t('user.tradeDialogContractUnitCostDesc')
    },
    {
      mode: 'value',
      title: $t('user.tradeDialogContractUnitValue', { coin }),
      description: $t('user.tradeDialogContractUnitValueDesc')
    }
  ]
}

export function getFuturesOrderUnitTitle(mode: FuturesOrderUnitMode, baseCoin: string, quoteCoin: string): string {
  return getFuturesOrderUnitOptions(baseCoin, quoteCoin).find(option => option.mode === mode)?.title ?? ''
}

export function truncateFuturesValue(value: string | null | undefined, precision: number): string {
  if (!value?.trim()) return ''

  const decimal = $b(value)
  if (!decimal.isFinite()) return ''

  const truncated = decimal.decimalPlaces(precision, 1).toFixed()
  return truncated.includes('.') ? truncated.replace(/0+$/, '').replace(/\.$/, '') : truncated
}

export function sanitizeFuturesValue(value: string): string {
  return value.replace(/[^\d.]/g, '').replace(/\.(?=.*\.)/g, '')
}

export function normalizeFuturesInput(value: string, precision: number, minimum: string): string {
  const normalized = truncateFuturesValue(value, precision)
  if (!normalized) return ''

  const decimal = $b(normalized)
  const minimumDecimal = $b(minimum)
  return decimal.isFinite() && minimumDecimal.isFinite() && decimal.gt(0) && decimal.lt(minimumDecimal)
    ? truncateFuturesValue(minimum, precision)
    : decimal.gt(0) ? normalized : ''
}

function isPositive(value: string | null | undefined): value is string {
  return !!value?.trim() && $b(value).isFinite() && $b(value).gt(0)
}

function getNonNegative(value: string | null | undefined): string {
  return value && $b(value).isFinite() && $b(value).gte(0) ? value : '0'
}

function multiply(left: string | null | undefined, right: string | null | undefined, precision: number): string {
  if (!isPositive(left) || !isPositive(right)) return ''
  return truncateFuturesValue($b(left).times(right).toFixed(), precision)
}

function divide(left: string | null | undefined, right: string | null | undefined, precision: number): string {
  if (!isPositive(left) || !isPositive(right)) return ''
  return truncateFuturesValue($b(left).dividedBy(right).toFixed(), precision)
}

export function formatFuturesDisplay(value: string | null | undefined, precision: number): string {
  const truncated = truncateFuturesValue(value, precision)
  if (!isPositive(truncated)) return '--'

  const normalized = $b(truncated).decimalPlaces(4, 1).toFixed(4).replace(/\.?0+$/, '')
  return $b(normalized).toFormat()
}

function resolveSidePrices(orderType: FuturesOrderType, currentPrice: string, inputPrice: string): FuturesSidePrices {
  const current = isPositive(currentPrice) ? currentPrice : ''
  const reference = orderType === 'limit' ? (isPositive(inputPrice) ? inputPrice : '') : current

  return {
    // Keep the PC bid/ask estimate convention: a limit long uses the delegate price,
    // while a short always uses the latest market price.
    long: orderType === 'limit' && reference ? reference : current,
    short: current,
    reference
  }
}

function isCostPriceWithinDeviation(price: string, currentPrice: string): boolean {
  if (!isPositive(price) || !isPositive(currentPrice)) return false
  return $b(price).minus(currentPrice).abs().div(currentPrice).lte('0.5')
}

function getFeeRate(orderType: FuturesOrderType, makerFeeRate?: string | null, takerFeeRate?: string | null): string {
  return getNonNegative(orderType === 'limit' ? makerFeeRate : takerFeeRate)
}

function getCostPrice(input: Pick<FuturesStatsInput, 'currentPrice' | 'leverage' | 'openCostUpRatio' | 'feeRateUpRatio' | 'makerFeeRate' | 'takerFeeRate' | 'pricePrecision' | 'orderType'>, price: string): string {
  if (!isCostPriceWithinDeviation(price, input.currentPrice) || !isPositive(String(input.leverage))) return ''

  const leverage = $b(input.leverage)
  const openCostUpRatio = $b(getNonNegative(input.openCostUpRatio))
  const feeRateUpRatio = $b(getNonNegative(input.feeRateUpRatio))
  const feeRate = $b(getFeeRate(input.orderType, input.makerFeeRate, input.takerFeeRate))
  const costPrice = $b(price)
    .times($b(1).plus(openCostUpRatio).div(leverage).plus(feeRate.times($b(1).plus(feeRateUpRatio))))

  // Match the PC estimate: keep the calculated unit cost at full precision, then
  // apply the symbol price precision only after it is multiplied by quantity.
  return costPrice.toString()
}

function getCloseCostPrice(input: Pick<FuturesStatsInput, 'orderType' | 'makerFeeRate' | 'takerFeeRate' | 'pricePrecision'>, price: string): string {
  if (!isPositive(price)) return ''
  return truncateFuturesValue(
    $b(price).times($b(1).plus(getFeeRate(input.orderType, input.makerFeeRate, input.takerFeeRate))).toFixed(),
    input.pricePrecision
  )
}

function getInputAmount(input: FuturesOrderUnitInput, maximum: string | null, precision: number): string {
  if (input.percent === undefined) return isPositive(input.amount) ? input.amount : ''
  if (!isPositive(maximum)) return ''
  return truncateFuturesValue($b(maximum).times(input.percent).dividedBy(100).toFixed(), precision)
}

function getMinimumPositive(left: string | null, right: string | null): string | null {
  if (!isPositive(left)) return isPositive(right) ? right : null
  if (!isPositive(right)) return left
  return $b(left).lte(right) ? left : right
}

function resolveQuantityFromUnit(input: FuturesStatsInput, amount: string, referencePrice: string): string {
  if (input.orderUnitMode === 'quantity')
    return truncateFuturesValue(amount, input.quantityPrecision)

  if (input.orderUnitMode === 'value')
    return divide(amount, referencePrice, input.quantityPrecision)

  const costPrice = input.positionMode === 'open'
    ? getCostPrice(input, referencePrice)
    : getCloseCostPrice(input, referencePrice)
  return divide(amount, costPrice, input.quantityPrecision)
}

function resolveQuantityMaximumInUnit(
  input: Pick<FuturesStatsInput, 'orderUnitMode' | 'orderType' | 'pricePrecision' | 'makerFeeRate' | 'takerFeeRate'> & { quantityPrecision: number },
  quantity: string | null,
  referencePrice: string
): string {
  if (input.orderUnitMode === 'quantity')
    return truncateFuturesValue(quantity, input.quantityPrecision)

  if (input.orderUnitMode === 'value')
    return multiply(quantity, referencePrice, input.pricePrecision)

  return multiply(quantity, getCloseCostPrice(input, referencePrice), input.pricePrecision)
}

export function getFuturesPositionsAvailable(positions: FuturesPositionItem[]): { longAvailable: string | null, shortAvailable: string | null } {
  return {
    longAvailable: positions.find(item => item.holdSide === 'long')?.available ?? null,
    shortAvailable: positions.find(item => item.holdSide === 'short')?.available ?? null
  }
}

export function resolveFuturesAvailability(input: {
  orderUnitMode: FuturesOrderUnitMode
  positionMode: FuturesPositionMode
  loading: boolean
  maxOpen: FuturesMaxOpenAvailableResult | null
  referencePrice: string
  rules: FuturesOrderUnitRules
}): FuturesAvailabilityDisplay {
  if (input.positionMode !== 'open' || input.loading || !input.maxOpen?.supported) {
    return { long: '', short: '', longDisplay: '--', shortDisplay: '--' }
  }

  let long = ''
  let short = ''
  if (input.orderUnitMode === 'quantity') {
    long = truncateFuturesValue(input.maxOpen.maxBuyOpen, input.rules.quantityPrecision)
    short = truncateFuturesValue(input.maxOpen.maxSellOpen, input.rules.quantityPrecision)
  } else if (input.orderUnitMode === 'cost') {
    long = truncateFuturesValue(input.maxOpen.buyOpenCost, input.rules.pricePrecision)
    short = truncateFuturesValue(input.maxOpen.sellOpenCost, input.rules.pricePrecision)
  } else {
    const longQuantity = truncateFuturesValue(input.maxOpen.maxBuyOpen, input.rules.quantityPrecision)
    const shortQuantity = truncateFuturesValue(input.maxOpen.maxSellOpen, input.rules.quantityPrecision)
    long = multiply(longQuantity, input.referencePrice, input.rules.pricePrecision)
    short = multiply(shortQuantity, input.referencePrice, input.rules.pricePrecision)
  }

  const precision = input.orderUnitMode === 'quantity' ? input.rules.quantityPrecision : input.rules.pricePrecision
  return {
    long,
    short,
    longDisplay: formatFuturesDisplay(long, precision),
    shortDisplay: formatFuturesDisplay(short, precision)
  }
}

export function resolveFuturesSliderMaximum(input: {
  availability: Pick<FuturesAvailabilityDisplay, 'long' | 'short'>
}): string | null {
  return getMinimumPositive(input.availability.long, input.availability.short)
}

export function resolveFuturesCloseSliderMaximum(input: Pick<
  FuturesStatsInput,
  'orderUnitMode' | 'orderType' | 'currentPrice' | 'inputPrice' | 'pricePrecision' | 'makerFeeRate' | 'takerFeeRate' | 'longAvailable' | 'shortAvailable'
>): string | null {
  const sidePrices = resolveSidePrices(input.orderType, input.currentPrice, input.inputPrice)
  if (!sidePrices.reference) return null

  const long = resolveQuantityMaximumInUnit(input, input.longAvailable, sidePrices.reference)
  if (isPositive(long)) return long

  const short = resolveQuantityMaximumInUnit(input, input.shortAvailable, sidePrices.reference)
  return isPositive(short) ? short : null
}

export function resolveFuturesStats(input: FuturesStatsInput): FuturesStatsValues {
  const sidePrices = resolveSidePrices(input.orderType, input.currentPrice, input.inputPrice)
  if (!sidePrices.reference) return emptyStats()

  const longMaximum = input.positionMode === 'open'
    ? input.longMaxOpen
    : resolveQuantityMaximumInUnit(input, input.longAvailable, sidePrices.reference)
  const shortMaximum = input.positionMode === 'open'
    ? input.shortMaxOpen
    : resolveQuantityMaximumInUnit(input, input.shortAvailable, sidePrices.reference)
  const unitPrecision = input.orderUnitMode === 'quantity' ? input.quantityPrecision : input.pricePrecision
  const commonMaximum = getMinimumPositive(longMaximum, shortMaximum)
  const previewAmount = getInputAmount(input.input, commonMaximum, unitPrecision)
  const longSubmitAmount = getInputAmount(input.input, longMaximum, unitPrecision)
  const shortSubmitAmount = getInputAmount(input.input, shortMaximum, unitPrecision)
  const longSubmitQuantity = resolveQuantityFromUnit(input, longSubmitAmount, sidePrices.reference)
  const shortSubmitQuantity = resolveQuantityFromUnit(input, shortSubmitAmount, sidePrices.reference)
  const previewQuantity = resolveQuantityFromUnit(input, previewAmount, sidePrices.reference)

  const longEstimateQuantity = input.orderUnitMode === 'value'
    ? divide(previewAmount, sidePrices.long, input.quantityPrecision)
    : previewQuantity
  const shortEstimateQuantity = input.orderUnitMode === 'value'
    ? divide(previewAmount, sidePrices.short, input.quantityPrecision)
    : previewQuantity
  const longValue = input.orderUnitMode === 'quantity'
    ? multiply(longEstimateQuantity, sidePrices.long, input.pricePrecision)
    : ''
  const shortValue = input.orderUnitMode === 'quantity'
    ? multiply(shortEstimateQuantity, sidePrices.short, input.pricePrecision)
    : ''
  const longUnitCostPrice = input.positionMode === 'open' ? getCostPrice(input, sidePrices.long) : ''
  const shortUnitCostPrice = input.positionMode === 'open' ? getCostPrice(input, sidePrices.short) : ''
  const longCost = multiply(longEstimateQuantity, longUnitCostPrice, input.pricePrecision)
  const shortCost = multiply(shortEstimateQuantity, shortUnitCostPrice, input.pricePrecision)

  return {
    longSubmitQuantity,
    shortSubmitQuantity,
    longEstimateQuantity,
    shortEstimateQuantity,
    longQuantity: formatFuturesDisplay(longEstimateQuantity, input.quantityPrecision),
    shortQuantity: formatFuturesDisplay(shortEstimateQuantity, input.quantityPrecision),
    longValue: formatFuturesDisplay(longValue, input.pricePrecision),
    shortValue: formatFuturesDisplay(shortValue, input.pricePrecision),
    longCost: formatFuturesDisplay(longCost, input.pricePrecision),
    shortCost: formatFuturesDisplay(shortCost, input.pricePrecision)
  }
}
