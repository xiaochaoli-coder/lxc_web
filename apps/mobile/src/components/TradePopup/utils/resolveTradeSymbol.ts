interface TradeSymbolItem {
  symbol: string
  baseVsTokenId: number | null
}

export function resolveTradeVsToken<T extends TradeSymbolItem>(
  items: T[],
  targetVsTokenId: number | string | null | undefined
): T | null {
  if (targetVsTokenId === null || targetVsTokenId === undefined || targetVsTokenId === '') {
    return null
  }

  return items.find(item => String(item.baseVsTokenId) === String(targetVsTokenId)) ?? null
}

export function resolveTradeSymbol<T extends TradeSymbolItem>(
  items: T[],
  targetSymbol: string | null | undefined
): T | null {
  if (!targetSymbol) {
    return null
  }

  return items.find(item => item.symbol === targetSymbol) ?? null
}
