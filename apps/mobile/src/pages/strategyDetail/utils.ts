import type {
  StrategyDetailResult,
  StrategyPageSummary,
  StrategyReturnCurvePoint
} from '@valulu/api/strategy'
import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'
import { $b } from '@/utils'

dayjs.extend(utc)

export const EMPTY_VALUE = '--'

export function trimDecimal(value: string) {
  return value.replace(/\.?0+$/, '')
}

export function formatDecimal(value?: string | null, precision = 2) {
  if (value === null || value === undefined) return EMPTY_VALUE
  const decimal = $b(value)
  return decimal.isFinite() ? trimDecimal(decimal.toFixed(precision)) : EMPTY_VALUE
}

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

export function normalizeReturnCurve(items: StrategyReturnCurvePoint[]) {
  return items
    .map(item => {
      const timestamp = Number(item.ts)
      const value = $b(item.returnRate)
      if (!Number.isFinite(timestamp) || !value.isFinite()) return null
      return [timestamp * 1000, value.times(100).toNumber()] as [number, number]
    })
    .filter((item): item is [number, number] => item !== null)
    .sort(([first], [second]) => first - second)
}

export function formatBacktestWindow(
  window: NonNullable<StrategyDetailResult['riskScope']>['backtestWindow'],
  formatDays: (days: string) => string
) {
  if (!window) return EMPTY_VALUE
  const start = Number(window.startTs)
  const end = Number(window.endTs)
  const days = $b(window.durationDays)
  if (!Number.isFinite(start) || !Number.isFinite(end) || !days.isFinite()) return EMPTY_VALUE
  return `${dayjs.unix(start).utc().format('YYYY-MM-DD')} ~ ${dayjs.unix(end).utc().format('YYYY-MM-DD')} (${formatDays(days.toFixed(0))})`
}

export function formatLeverage(value?: string | null) {
  const leverage = formatDecimal(value, 4)
  return leverage === EMPTY_VALUE ? EMPTY_VALUE : `${leverage}x`
}

export function formatFloatingLoss(value?: string | null) {
  if (value === null || value === undefined) return EMPTY_VALUE
  const percentage = $b(value).abs().times(100)
  if (!percentage.isFinite()) return EMPTY_VALUE
  return percentage.isZero() ? '0%' : `-${trimDecimal(percentage.toFixed(2))}%`
}

export function formatBps(value?: string | null) {
  const formatted = formatDecimal(value, 4)
  return formatted === EMPTY_VALUE ? EMPTY_VALUE : `${formatted}bp`
}
