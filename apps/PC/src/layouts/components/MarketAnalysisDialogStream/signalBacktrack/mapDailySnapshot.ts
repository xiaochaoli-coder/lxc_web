import type { TokenMarketDailySnapshotTokenVo, TokenMarketDailySnapshotVo, TokenMarketHourlyClosePriceVo } from '@valulu/api/ai'
import type { BacktrackCoinRow, BacktrackDayItem } from './types'
import dayjs from 'dayjs'
import {
  mapFourPeriodSignalChain,
  readFourPeriodSignalChain
} from './normalizeDailySnapshotSignal'

export const BACKTRACK_SNAPSHOT_DAYS = 7

const SYMBOL_ORDER: Array<'BTC' | 'ETH'> = ['BTC', 'ETH']

const SPARKLINE_POINT_COUNT = 7
const SPARKLINE_Y_MIN = 0.08
const SPARKLINE_Y_MAX = 0.92

const BACKTRACK_WEEKDAY_LABEL_KEYS = [
  'backtrackWeekdaySun',
  'backtrackWeekdayMon',
  'backtrackWeekdayTue',
  'backtrackWeekdayWed',
  'backtrackWeekdayThu',
  'backtrackWeekdayFri',
  'backtrackWeekdaySat'
] as const

function parseHourlyTimeMs(time: number | string): number {
  if (typeof time === 'number' && Number.isFinite(time))
    return time

  const text = String(time ?? '').trim()
  if (!text)
    return Number.NaN

  const numeric = Number(text)
  if (Number.isFinite(numeric))
    return numeric

  const parsed = dayjs(text)
  return parsed.isValid() ? parsed.valueOf() : Number.NaN
}

function sortHourlyClosePricesByTimeAsc(
  prices: TokenMarketHourlyClosePriceVo[] | undefined
): TokenMarketHourlyClosePriceVo[] {
  if (!prices?.length)
    return []

  return [...prices].sort((a, b) => {
    const timeA = parseHourlyTimeMs(a.time)
    const timeB = parseHourlyTimeMs(b.time)
    if (!Number.isFinite(timeA) && !Number.isFinite(timeB))
      return 0
    if (!Number.isFinite(timeA))
      return 1
    if (!Number.isFinite(timeB))
      return -1
    return timeA - timeB
  })
}

function readHourlyClosePrices(
  item: TokenMarketDailySnapshotTokenVo & Record<string, unknown>
): TokenMarketHourlyClosePriceVo[] | undefined {
  const prices = item.hourlyClosePrices ?? item.hourly_close_prices
  return Array.isArray(prices) ? prices : undefined
}

function buildSparklineFromHourlyCloses(
  sortedPrices: TokenMarketHourlyClosePriceVo[]
): number[] | null {
  if (sortedPrices.length < 2)
    return null

  const points = sortedPrices
    .map(point => ({
      time: parseHourlyTimeMs(point.time),
      close: $b(point.close)
    }))
    .filter(point => Number.isFinite(point.time) && point.close.isFinite())

  if (points.length < 2)
    return null

  let min = points[0].close
  let max = points[0].close
  for (const point of points) {
    if (point.close.comparedTo(min) < 0)
      min = point.close
    if (point.close.comparedTo(max) > 0)
      max = point.close
  }

  const range = max.minus(min)
  const ySpan = $b(SPARKLINE_Y_MAX).minus(SPARKLINE_Y_MIN)

  if (range.isZero())
    return points.map(() => 0.5)

  // y 越大表示价格越高；KlineSparkline 内用 (1 - y) 映射到 SVG 坐标（高价在上）
  return points.map(point => {
    const ratio = point.close.minus(min).div(range)
    return $b(SPARKLINE_Y_MIN).plus(ratio.times(ySpan)).toNumber()
  })
}

function formatConclusionRatio(value: number | string | undefined): string {
  const rate = $b(value ?? '')
  if (!rate.isFinite())
    return '--'
  return `${rate.toFixed(0)}%`
}

function formatDailyChangePct(value: number | string | undefined): string {
  const rate = $b(value ?? 0)
  if (!rate.isFinite())
    return '--'
  const sign = rate.comparedTo(0) > 0 ? '+' : ''
  return `${sign}${rate.toFixed(2)}%`
}

function buildSparklineFromChangePct(value: number | string | undefined): number[] {
  const rate = $b(value ?? 0)
  if (!rate.isFinite())
    return Array.from({ length: SPARKLINE_POINT_COUNT }, () => 0.5)

  const cmp = rate.comparedTo(0)
  if (cmp === 0)
    return Array.from({ length: SPARKLINE_POINT_COUNT }, () => 0.5)

  const start = cmp > 0 ? SPARKLINE_Y_MIN : SPARKLINE_Y_MAX
  const end = cmp > 0 ? SPARKLINE_Y_MAX : SPARKLINE_Y_MIN
  const step = SPARKLINE_POINT_COUNT > 1 ? (end - start) / (SPARKLINE_POINT_COUNT - 1) : 0

  return Array.from({ length: SPARKLINE_POINT_COUNT }, (_, index) => start + step * index)
}

function mapTokenItem(item: TokenMarketDailySnapshotTokenVo): BacktrackCoinRow | null {
  const symbol = String(item.symbol ?? '').toUpperCase()
  if (symbol !== 'BTC' && symbol !== 'ETH')
    return null

  return {
    symbol,
    signalChain: mapFourPeriodSignalChain(
      readFourPeriodSignalChain(item as TokenMarketDailySnapshotTokenVo & Record<string, unknown>)
    ),
    klinePoints: buildSparklineFromHourlyCloses(
      sortHourlyClosePricesByTimeAsc(readHourlyClosePrices(item))
    ) ?? buildSparklineFromChangePct(item.dailyChangePct),
    dailyChange: formatDailyChangePct(item.dailyChangePct),
    conclusionRatio: formatConclusionRatio(item.conclusionRatio)
  }
}

function mapDayItem(day: TokenMarketDailySnapshotVo): BacktrackDayItem | null {
  const dateKey = String(day.date ?? '').trim()
  if (!dateKey)
    return null

  const parsed = dayjs(dateKey)
  if (!parsed.isValid())
    return null

  const isToday = parsed.isSame(dayjs(), 'day')
  const rowBySymbol = new Map<'BTC' | 'ETH', BacktrackCoinRow>()

  for (const item of day.items ?? []) {
    const row = mapTokenItem(item)
    if (row)
      rowBySymbol.set(row.symbol, row)
  }

  const rows = SYMBOL_ORDER.flatMap(symbol => {
    const row = rowBySymbol.get(symbol)
    return row ? [row] : []
  })

  if (!rows.length)
    return null

  return {
    dateKey,
    dateLabel: parsed.format('MM/DD'),
    weekdayLabel: isToday ? 'backtrackToday' : BACKTRACK_WEEKDAY_LABEL_KEYS[parsed.day()],
    isToday,
    rows
  }
}

export function mapDailySnapshotToBacktrackDays(days: TokenMarketDailySnapshotVo[]): BacktrackDayItem[] {
  return days
    .map(mapDayItem)
    .filter((day): day is BacktrackDayItem => day != null)
}
