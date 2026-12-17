import type { FuturesPlaceOrderParams } from '@valulu/api/tradeOrder'
import { $b, $t, formatThousandth } from '@/utils'

export type FuturesOrderAction = 'open-long' | 'open-short' | 'close-long' | 'close-short'
export type FuturesOrderType = 'limit' | 'market'

export interface FuturesOrderPreviewInput {
  symbol: string
  credentialId: string
  baseCoin: string
  quoteCoin: string
  productType: string
  action: FuturesOrderAction
  orderType: FuturesOrderType
  marginMode: 'cross' | 'isolated'
  leverage: number
  price: string
  currentPrice: string
  quantity: string
  closeAvailable?: string | null
  margin?: string
  liqPrice?: string | null
  takeProfit?: string
  stopLoss?: string
  pricePrecision: number
  quantityPrecision: number
}

export interface FuturesOrderPreview {
  symbol: string
  action: FuturesOrderAction
  actionLabel: string
  marginModeLabel: string
  leverageLabel: string
  priceDisplay: string
  currentPriceDisplay: string
  quantityDisplay: string
  marginDisplay?: string
  liqPriceDisplay: string
  takeProfitDisplay?: string
  stopLossDisplay?: string
  request: FuturesPlaceOrderParams
}

function truncate(value: string | null | undefined, precision: number): string {
  if (!value?.trim()) return ''

  const decimal = $b(value)
  if (!decimal.isFinite()) return ''

  const result = decimal.decimalPlaces(precision, 1).toFixed()
  return result.includes('.') ? result.replace(/0+$/, '').replace(/\.$/, '') : result
}

function isPositive(value: string): boolean {
  const decimal = $b(value)
  return decimal.isFinite() && decimal.gt(0)
}

function formatDisplay(value: string, unit: string): string {
  return `${formatThousandth(value)} ${unit}`
}

function getActionMeta(action: FuturesOrderAction): Pick<FuturesPlaceOrderParams, 'side' | 'tradeSide'> & { label: string } {
  switch (action) {
    case 'open-long':
      return { side: 1, tradeSide: 'open', label: $t('user.tradeDialogOpenLong') }
    case 'open-short':
      return { side: 2, tradeSide: 'open', label: $t('user.tradeDialogOpenShort') }
    case 'close-long':
      return { side: 2, tradeSide: 'close', label: $t('user.tradeDialogCloseLong') }
    case 'close-short':
      return { side: 1, tradeSide: 'close', label: $t('user.tradeDialogCloseShort') }
  }
}

export function resolveFuturesOrderPreview(input: FuturesOrderPreviewInput): FuturesOrderPreview | null {
  const quantity = truncate(input.quantity, input.quantityPrecision)
  const currentPrice = truncate(input.currentPrice, input.pricePrecision)
  const price = input.orderType === 'limit' ? truncate(input.price, input.pricePrecision) : ''
  if (!isPositive(quantity) || !isPositive(currentPrice) || (input.orderType === 'limit' && !isPositive(price))) return null

  const isClosing = input.action.startsWith('close')
  if (isClosing) {
    const closeAvailable = truncate(input.closeAvailable, input.quantityPrecision)
    if (!isPositive(closeAvailable) || $b(quantity).gt(closeAvailable)) return null
  }

  const takeProfit = !isClosing ? truncate(input.takeProfit, input.pricePrecision) : ''
  const stopLoss = !isClosing ? truncate(input.stopLoss, input.pricePrecision) : ''
  if ((takeProfit && !isPositive(takeProfit)) || (stopLoss && !isPositive(stopLoss))) return null

  const actionMeta = getActionMeta(input.action)
  const margin = !isClosing ? truncate(input.margin, input.pricePrecision) : ''
  const liqPrice = truncate(input.liqPrice, input.pricePrecision)
  const request: FuturesPlaceOrderParams = {
    symbol: input.symbol,
    credentialId: input.credentialId,
    side: actionMeta.side,
    tradeSide: actionMeta.tradeSide,
    orderType: input.orderType === 'limit' ? 1 : 2,
    size: quantity,
    productType: input.productType,
    marginMode: input.marginMode === 'cross' ? 'crossed' : 'isolated',
    marginCoin: input.quoteCoin,
    leverage: input.leverage,
    force: 'gtc'
  }
  if (input.orderType === 'limit') request.price = price
  if (takeProfit) request.presetStopSurplusPrice = takeProfit
  if (stopLoss) request.presetStopLossPrice = stopLoss

  return {
    symbol: input.symbol,
    action: input.action,
    actionLabel: actionMeta.label,
    marginModeLabel: input.marginMode === 'cross' ? $t('user.tradeDialogMarginCross') : $t('user.tradeDialogMarginIsolated'),
    leverageLabel: `${input.leverage}X`,
    priceDisplay: input.orderType === 'limit' ? formatDisplay(price, input.quoteCoin) : $t('user.tradeDialogMarketFill'),
    currentPriceDisplay: formatDisplay(currentPrice, input.quoteCoin),
    quantityDisplay: formatDisplay(quantity, input.baseCoin),
    marginDisplay: isClosing ? undefined : (margin ? formatDisplay(margin, input.quoteCoin) : '--'),
    liqPriceDisplay: isPositive(liqPrice) ? formatDisplay(liqPrice, input.quoteCoin) : '--',
    takeProfitDisplay: takeProfit ? formatDisplay(takeProfit, input.quoteCoin) : undefined,
    stopLossDisplay: stopLoss ? formatDisplay(stopLoss, input.quoteCoin) : undefined,
    request
  }
}
