import type { TradeApiOperationMarketType, TradeApiOperationRecord, TradeApiOperationSide } from '@valulu/api/tradeApi'

export interface TradeApiOperationDisplayLabels {
  buy: string
  sell: string
  openLong: string
  openShort: string
  closeLong: string
  closeShort: string
  normal: string
  tpsl: string
  trigger: string
  trailing: string
  platform: string
  api: string
  web: string
  app: string
  system: string
  flashClose: string
  reverse: string
  unknown: string
}

export interface TradeApiOperationDirectionDisplay {
  label: string
  tone: 'buy' | 'sell' | 'neutral'
}

export function resolveTradeApiOperationDirection(
  row: Pick<TradeApiOperationRecord, 'type' | 'side' | 'tradeSide'>,
  labels: Pick<TradeApiOperationDisplayLabels, 'buy' | 'sell' | 'openLong' | 'openShort' | 'closeLong' | 'closeShort'>
): TradeApiOperationDirectionDisplay {
  const fallback = resolveSideLabel(row.side, labels)

  if (row.type !== 2 || !row.tradeSide)
    return fallback

  if (row.tradeSide === 'open') {
    return row.side === 1
      ? { label: labels.openLong, tone: 'buy' }
      : { label: labels.openShort, tone: 'sell' }
  }

  if (row.tradeSide === 'close') {
    return row.side === 1
      ? { label: labels.closeShort, tone: 'buy' }
      : { label: labels.closeLong, tone: 'sell' }
  }

  return fallback
}

export function resolveTradeApiOperationStrategyLabel(
  strategyType: TradeApiOperationRecord['strategyType'],
  labels: Pick<TradeApiOperationDisplayLabels, 'normal' | 'tpsl' | 'trigger' | 'trailing' | 'unknown'>
) {
  if (!strategyType)
    return labels.normal

  const labelMap: Record<string, string> = {
    TPSL: labels.tpsl,
    TRIGGER: labels.trigger,
    TRAILING: labels.trailing
  }

  return labelMap[strategyType] ?? labels.unknown
}

export function resolveTradeApiOperationSourceLabel(
  orderSource: TradeApiOperationRecord['orderSource'],
  labels: Pick<TradeApiOperationDisplayLabels, 'platform' | 'api' | 'web' | 'app' | 'system' | 'tpsl' | 'flashClose' | 'reverse' | 'unknown'>
) {
  if (!orderSource)
    return '--'

  const labelMap: Record<string, string> = {
    PLATFORM: labels.platform,
    API: labels.api,
    WEB: labels.web,
    APP: labels.app,
    SYS: labels.system,
    TPSL: labels.tpsl,
    FLASH_CLOSE: labels.flashClose,
    REVERSE: labels.reverse,
    UNKNOWN: '--'
  }

  return labelMap[orderSource] ?? '--'
}

export function isTradeApiOperationMarketType(value: unknown): value is TradeApiOperationMarketType {
  return value === 1 || value === 2
}

export function isTradeApiOperationSide(value: unknown): value is TradeApiOperationSide {
  return value === 1 || value === 2
}

function resolveSideLabel(
  side: TradeApiOperationSide,
  labels: Pick<TradeApiOperationDisplayLabels, 'buy' | 'sell'>
): TradeApiOperationDirectionDisplay {
  return side === 1
    ? { label: labels.buy, tone: 'buy' }
    : { label: labels.sell, tone: 'sell' }
}
