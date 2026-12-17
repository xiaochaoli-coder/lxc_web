import type { StrategyPageSummary } from '@valulu/api/strategy'
import { $b } from '@/utils'

const EMPTY_VALUE = '--'

export function formatPercentage(value?: string | null, showPositiveSign = false) {
  if (value === null || value === undefined) return EMPTY_VALUE
  const percentage = $b(value).times(100)
  if (!percentage.isFinite()) return EMPTY_VALUE
  const sign = showPositiveSign && percentage.gt(0) ? '+' : ''
  return `${sign}${percentage.toFixed(2)}%`
}

export function getChangeClass(value?: string | null) {
  if (value === null || value === undefined) return 'color-text-500'
  return $b(value).lt(0) ? 'color-state-error-500' : 'color-state-success-500'
}

export function getStrategyCagr(strategy?: StrategyPageSummary) {
  return strategy?.performance?.navKind === 'backtest'
    ? strategy.performance.cagr
    : strategy?.backtestCagr
}
