import { $t } from '@/utils'

export type CompactColumnKey
  = | 'symbol'
    | 'total'
    | 'averageOpenPrice'
    | 'liquidationPrice'
    | 'margin'
    | 'unrealizedPnl'
    | 'realizedPnl'
    | 'flashClose'
    | 'reverse'
    | 'takeProfitStopLoss'
    | 'close'

export interface CompactColumnOption {
  label: () => string
  value: CompactColumnKey
}

export const CONTRACT_POSITION_COMPACT_COLUMNS_STORAGE_KEY = 'contract-position-compact-columns'

export const DEFAULT_CONTRACT_POSITION_COMPACT_COLUMN_KEYS: CompactColumnKey[] = [
  'symbol',
  'total',
  'averageOpenPrice',
  'liquidationPrice',
  'margin',
  'unrealizedPnl',
  'realizedPnl',
  'flashClose',
  'reverse',
  'takeProfitStopLoss',
  'close'
]

const compactColumnKeySet = new Set<string>(DEFAULT_CONTRACT_POSITION_COMPACT_COLUMN_KEYS)

export function getCompactColumnOptions(): CompactColumnOption[] {
  return [
    { label: () => $t('token.contractPositionContract'), value: 'symbol' },
    { label: () => $t('token.contractPositionSize'), value: 'total' },
    { label: () => $t('token.contractPositionAvgMarkPrice'), value: 'averageOpenPrice' },
    { label: () => $t('token.contractPositionLiquidationPrice'), value: 'liquidationPrice' },
    { label: () => $t('token.contractPositionMargin'), value: 'margin' },
    { label: () => $t('token.contractPositionUnrealizedPnlRoi'), value: 'unrealizedPnl' },
    { label: () => $t('token.contractPositionRealizedPnl'), value: 'realizedPnl' },
    { label: () => $t('user.tradeApiFlashClose'), value: 'flashClose' },
    { label: () => $t('user.tradeApiReversePosition'), value: 'reverse' },
    { label: () => $t('user.tradeApiTakeProfitStopLoss'), value: 'takeProfitStopLoss' },
    { label: () => $t('user.tradeDialogPositionClose'), value: 'close' }
  ]
}

export function resolveCompactColumnKeys(value: unknown): CompactColumnKey[] {
  if (!Array.isArray(value))
    return [...DEFAULT_CONTRACT_POSITION_COMPACT_COLUMN_KEYS]

  const resolved: CompactColumnKey[] = []
  const seen = new Set<string>()

  for (const key of value) {
    if (typeof key !== 'string' || !compactColumnKeySet.has(key) || seen.has(key))
      continue
    seen.add(key)
    resolved.push(key as CompactColumnKey)
  }

  return resolved.length ? resolved : [...DEFAULT_CONTRACT_POSITION_COMPACT_COLUMN_KEYS]
}

export function parseCompactColumnKeys(raw: string): CompactColumnKey[] {
  try {
    return resolveCompactColumnKeys(JSON.parse(raw))
  } catch {
    return [...DEFAULT_CONTRACT_POSITION_COMPACT_COLUMN_KEYS]
  }
}
