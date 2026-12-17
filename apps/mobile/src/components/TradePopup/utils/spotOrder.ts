import type { SpotPlaceOrderParams } from '@valulu/api/tradeOrder'
import { $b, $t, formatThousandth } from '@/utils'

export type SpotOrderSide = 'buy' | 'sell'
export type SpotOrderType = 'limit' | 'market'
export type MarketInputMode = 'quantity' | 'amount'

export interface SpotOrderSymbolRules {
  minTradeAmount: string
  minTradeUsdt: string
  pricePrecision: number
  quantityPrecision: number
}

export interface SpotOrderPreviewInput {
  symbol: string
  credentialId: string
  baseCoin: string
  quoteCoin: string
  side: SpotOrderSide
  orderType: SpotOrderType
  marketInputMode: MarketInputMode
  price: string
  currentPrice: string
  quantity: string
  amount: string
  takeProfit?: string
  stopLoss?: string
  rules: SpotOrderSymbolRules
}

export interface SpotOrderPreview {
  symbol: string
  side: SpotOrderSide
  orderType: SpotOrderType
  sideLabel: string
  orderTypeLabel: string
  priceDisplay: string
  quantityDisplay: string
  amountDisplay: string
  takeProfitDisplay?: string
  stopLossDisplay?: string
  request: SpotPlaceOrderParams
}

function truncate(value: string, precision: number) {
  const decimal = $b(value)
  if (!decimal.isFinite()) return ''
  const result = decimal.decimalPlaces(precision, 1).toFixed()
  return result.includes('.') ? result.replace(/0+$/, '').replace(/\.$/, '') : result
}

function isPositive(value: string) {
  const decimal = $b(value)
  return decimal.isFinite() && decimal.gt(0)
}

function display(value: string, unit: string) {
  return `${formatThousandth(value)} ${unit}`
}

export function resolveSpotOrderPreview(input: SpotOrderPreviewInput): SpotOrderPreview | null {
  const { rules } = input
  const unitPrice = input.orderType === 'limit' ? truncate(input.price, rules.pricePrecision) : truncate(input.currentPrice, rules.pricePrecision)
  if (!isPositive(unitPrice)) return null

  let normalizedQuantity = truncate(input.quantity, rules.quantityPrecision)
  let normalizedAmount = truncate(input.amount, rules.pricePrecision)

  if (input.orderType === 'market' && input.marketInputMode === 'amount') {
    if (!isPositive(normalizedAmount) || $b(normalizedAmount).lt(rules.minTradeUsdt)) return null
    normalizedQuantity = truncate($b(normalizedAmount).dividedBy(unitPrice).toFixed(), rules.quantityPrecision)
  } else {
    if (!isPositive(normalizedQuantity) || $b(normalizedQuantity).lt(rules.minTradeAmount)) return null
    normalizedAmount = truncate($b(unitPrice).times(normalizedQuantity).toFixed(), rules.pricePrecision)
  }

  if (!isPositive(normalizedQuantity) || !isPositive(normalizedAmount) || $b(normalizedAmount).lt(rules.minTradeUsdt)) return null

  const takeProfit = input.takeProfit ? truncate(input.takeProfit, rules.pricePrecision) : ''
  const stopLoss = input.stopLoss ? truncate(input.stopLoss, rules.pricePrecision) : ''
  if ((takeProfit && !isPositive(takeProfit)) || (stopLoss && !isPositive(stopLoss))) return null

  const request: SpotPlaceOrderParams = {
    symbol: input.symbol,
    credentialId: input.credentialId,
    side: input.side === 'buy' ? 1 : 2,
    orderType: input.orderType === 'limit' ? 1 : 2,
    size: input.orderType === 'market' && input.side === 'buy' ? normalizedAmount : normalizedQuantity
  }
  if (input.orderType === 'limit') request.price = unitPrice
  if (takeProfit) request.presetTakeProfitPrice = takeProfit
  if (stopLoss) request.presetStopLossPrice = stopLoss

  return {
    symbol: input.symbol,
    side: input.side,
    orderType: input.orderType,
    sideLabel: input.side === 'buy' ? $t('mock.buy') : $t('mock.sell'),
    orderTypeLabel: input.orderType === 'limit' ? $t('mock.limitOrder') : $t('user.tradeDialogOrderTypeMarket'),
    priceDisplay: input.orderType === 'limit' ? display(unitPrice, input.quoteCoin) : $t('user.tradeDialogMarketFill'),
    quantityDisplay: display(normalizedQuantity, input.baseCoin),
    amountDisplay: display(normalizedAmount, input.quoteCoin),
    takeProfitDisplay: takeProfit ? display(takeProfit, input.quoteCoin) : undefined,
    stopLossDisplay: stopLoss ? display(stopLoss, input.quoteCoin) : undefined,
    request
  }
}
