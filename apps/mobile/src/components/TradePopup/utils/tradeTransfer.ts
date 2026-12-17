export interface TradeTransferDirection {
  fromType: 'spot' | 'usdt_futures'
  toType: 'spot' | 'usdt_futures'
}

export const DEFAULT_TRADE_TRANSFER_DIRECTION: TradeTransferDirection = {
  fromType: 'usdt_futures',
  toType: 'spot'
}

export const TRADE_TRANSFER_AMOUNT_PRECISION = 2

export function canOpenTradeTransfer(accountType: string | null | undefined): boolean {
  return accountType?.trim().toUpperCase() === 'CLASSIC'
}

export function resolveTradeTransferCoinOptions(quoteCoin: string | null | undefined): string[] {
  const normalizedQuoteCoin = quoteCoin?.trim().toUpperCase()
  return normalizedQuoteCoin && normalizedQuoteCoin !== 'USDT'
    ? ['USDT', normalizedQuoteCoin]
    : ['USDT']
}

export function swapTradeTransferDirection(direction: TradeTransferDirection): TradeTransferDirection {
  return {
    fromType: direction.toType,
    toType: direction.fromType
  }
}

export function normalizeTradeTransferAmount(value: string): string {
  return value.replace(/,/g, '').trim()
}

/** Truncates transfer values without rounding and removes unnecessary decimal zeros. */
export function truncateTradeTransferAmount(value: string): string {
  const normalized = normalizeTradeTransferAmount(value)
  if (!/^(?:\d+|\d*\.\d+)$/.test(normalized)) return ''

  const truncated = $b(normalized).decimalPlaces(TRADE_TRANSFER_AMOUNT_PRECISION, 1).toFixed()
  const [integer, decimal] = truncated.split('.')
  if (!decimal) return integer

  const trimmedDecimal = decimal.replace(/0+$/, '')
  return trimmedDecimal ? `${integer}.${trimmedDecimal}` : integer
}

export function isPositiveTradeTransferAmount(value: string): boolean {
  const normalized = normalizeTradeTransferAmount(value)
  return /^(?:\d+|\d*\.\d+)$/.test(normalized) && $b(normalized).gt(0)
}

export function isTradeTransferAmountGreaterThanAvailable(amount: string, available: string): boolean {
  if (!isPositiveTradeTransferAmount(amount) || !isPositiveTradeTransferAmount(available)) {
    return false
  }

  return $b(normalizeTradeTransferAmount(amount)).gt(normalizeTradeTransferAmount(available))
}
