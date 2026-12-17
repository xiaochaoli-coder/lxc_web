import type { FuturesFillDirection, SpotFillDirection, TradeType } from '@valulu/api/tradeOrder'

export function getFuturesFillDirectionLabel(direction: FuturesFillDirection | SpotFillDirection | null | undefined) {
  if (!direction)
    return '--'

  if (direction === 'BUY')
    return $t('mock.buy')

  if (direction === 'SELL')
    return $t('mock.sell')

  const labelMap: Record<FuturesFillDirection, string> = {
    OPEN_LONG: $t('user.tradeDialogOpenLong'),
    OPEN_SHORT: $t('user.tradeDialogOpenShort'),
    CLOSE_LONG: $t('user.tradeDialogCloseLong'),
    CLOSE_SHORT: $t('user.tradeDialogCloseShort')
  }

  return labelMap[direction] ?? direction
}

export function getFuturesFillDirectionClassName(direction: FuturesFillDirection | SpotFillDirection | null | undefined) {
  if (!direction)
    return 'text-body-3 color-text-950'

  if (direction === 'BUY')
    return 'text-body-3 color-state-success-500'

  if (direction === 'SELL')
    return 'text-body-3 color-state-error-500'

  if (direction === 'OPEN_LONG' || direction === 'OPEN_SHORT')
    return 'text-body-3 color-state-success-500'

  return 'text-body-3 color-state-error-500'
}

export function getFuturesFillLiquidityLabel(liquidity: 'TAKER' | 'MAKER' | null) {
  if (!liquidity)
    return '--'

  if (liquidity === 'TAKER')
    return $t('token.contractFillLiquidityTaker')

  return $t('token.contractFillLiquidityMaker')
}

export function getFillSymbolCoinTitle(tradeType: TradeType = 2) {
  return tradeType === 1
    ? $t('token.spotFillSymbolCoin')
    : $t('token.contractFillSymbolCoin')
}
