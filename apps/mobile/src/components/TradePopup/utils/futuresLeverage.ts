import { $b } from '@/utils'

export interface FuturesLeverageRange {
  minLever: number
  maxLever: number
}

const DEFAULT_MIN_LEVER = 1
const LEVERAGE_MARK_MIN_GAP = 5

function toPositiveInteger(value: string | number | null | undefined): number | null {
  if (value === null || value === undefined || value === '') return null

  const decimalValue = $b(value).decimalPlaces(0, 1)
  if (!decimalValue.isFinite() || decimalValue.lt(DEFAULT_MIN_LEVER)) return null

  return decimalValue.toNumber()
}

export function resolveFuturesLeverageRange(
  minLever?: string | number | null,
  maxLever?: string | number | null
): FuturesLeverageRange {
  const min = toPositiveInteger(minLever) ?? DEFAULT_MIN_LEVER
  const max = toPositiveInteger(maxLever) ?? min

  return {
    minLever: min,
    maxLever: Math.max(min, max)
  }
}

export function clampFuturesLeverage(
  value: string | number | null | undefined,
  range: FuturesLeverageRange
): number {
  const parsedValue = toPositiveInteger(value) ?? range.minLever
  return Math.min(range.maxLever, Math.max(range.minLever, parsedValue))
}

export function buildFuturesLeverageMarks(
  range: FuturesLeverageRange,
  tierLeverages?: Array<number | null | undefined>
): number[] {
  const tierMarks = (tierLeverages ?? [])
    .filter((leverage): leverage is number => typeof leverage === 'number')
    .map(leverage => clampFuturesLeverage(leverage, range))

  const normalizedMarks = [...new Set([
    range.minLever,
    ...tierMarks,
    range.maxLever
  ])].sort((left, right) => left - right)

  if (!tierMarks.length) return normalizedMarks

  const filteredMarks: number[] = []
  for (const mark of normalizedMarks) {
    const isBoundary = mark === range.minLever || mark === range.maxLever
    const lastKeptMark = filteredMarks[filteredMarks.length - 1]
    const shouldKeep = lastKeptMark === undefined
      || mark - lastKeptMark >= LEVERAGE_MARK_MIN_GAP
      || mark % LEVERAGE_MARK_MIN_GAP === 0

    if (isBoundary || shouldKeep) filteredMarks.push(mark)
  }

  return filteredMarks
}
