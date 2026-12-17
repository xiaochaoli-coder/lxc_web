import { addDaysYmd, compareYmd, pad2 } from '@/views/user/points/center/utils'

export interface ProjectedBreakdown {
  base: number
  continuous: number
  cumulative: number
}

function parseYyyyMm(ym: string) {
  const [y, m] = ym.split('-').map(Number)
  return { year: y, month: m }
}

export function parseSignedDatesFromApi(raw: unknown, fallbackBase: number): Map<string, number> {
  const map = new Map<string, number>()
  if (!Array.isArray(raw)) return map
  for (const item of raw) {
    if (typeof item === 'string') {
      map.set(item, fallbackBase)
      continue
    }
    if (item && typeof item === 'object' && typeof (item as { date?: string }).date === 'string') {
      const rec = item as { date: string, points?: number }
      const pts = rec.points == null ? fallbackBase : (Number(rec.points) || 0)
      map.set(rec.date, pts)
    }
  }
  return map
}

export function tierDeltaByTypeOnSign(
  prevStreak: number,
  nextStreak: number,
  prevMonthSigned: number,
  nextMonthSigned: number,
  tiers: any[]
) {
  let continuous = 0
  let cumulative = 0
  for (const t of tiers) {
    const req = Number(t.requiredDays)
    const reward = Number(t.rewardPoints) || 0
    if (t.tierType === 1 && nextStreak >= req && prevStreak < req) continuous += reward
    if (t.tierType === 2 && nextMonthSigned >= req && prevMonthSigned < req) cumulative += reward
  }
  return { continuous, cumulative }
}

export function tierDeltaOnSign(
  prevStreak: number,
  nextStreak: number,
  prevMonthSigned: number,
  nextMonthSigned: number,
  tiers: any[]
) {
  const { continuous, cumulative } = tierDeltaByTypeOnSign(
    prevStreak,
    nextStreak,
    prevMonthSigned,
    nextMonthSigned,
    tiers
  )
  return continuous + cumulative
}

export function iterYmdInclusive(fromYmd: string, toYmd: string) {
  const out: string[] = []
  if (compareYmd(fromYmd, toYmd) > 0) return out

  const [y0, m0, d0] = fromYmd.split('-').map(Number)
  const [y1, m1, d1] = toYmd.split('-').map(Number)
  let cur = new Date(y0, m0 - 1, d0)
  const end = new Date(y1, m1 - 1, d1)

  while (cur <= end) {
    out.push(`${cur.getFullYear()}-${pad2(cur.getMonth() + 1)}-${pad2(cur.getDate())}`)
    cur = new Date(cur.getFullYear(), cur.getMonth(), cur.getDate() + 1)
  }
  return out
}

export function getBaseSignPoints(calendarData: any | null): number {
  const n = Number(calendarData?.baseSignPoints)
  return Number.isFinite(n) ? n : 0
}

export function buildHistoricPastSignedBreakdownMap(options: {
  greedyPoints: boolean
  calendarData: any
  displayMonthYm: string
  signedSet: Set<string>
  tiers: any[]
  baseVal: number
  todayYmd: string
}): Map<string, ProjectedBreakdown> {
  const map = new Map<string, ProjectedBreakdown>()
  if (!options.greedyPoints) return map

  const monthYm = (options.calendarData.month || options.displayMonthYm) as string
  const { year, month } = parseYyyyMm(monthYm)
  const lastDay = new Date(year, month, 0).getDate()
  const monthList: string[] = []
  for (let dayNum = 1; dayNum <= lastDay; dayNum++) {
    monthList.push(`${year}-${pad2(month)}-${pad2(dayNum)}`)
  }

  let streak = 0
  let monthSigned = 0

  for (const dStr of monthList) {
    if (!options.signedSet.has(dStr)) {
      streak = 0
      continue
    }

    const prevStreak = streak
    const prevDayStr = addDaysYmd(dStr, -1)
    const nextStreak = options.signedSet.has(prevDayStr) ? prevStreak + 1 : 1
    monthSigned += 1
    const prevMonthSigned = monthSigned - 1
    streak = nextStreak

    if (compareYmd(dStr, options.todayYmd) < 0) {
      const { continuous, cumulative } = tierDeltaByTypeOnSign(
        prevStreak,
        nextStreak,
        prevMonthSigned,
        monthSigned,
        options.tiers
      )
      map.set(dStr, { base: options.baseVal, continuous, cumulative })
    }
  }

  return map
}

export function projectSignDayState(options: {
  calendarData: any
  displayMonthYm: string
  todayYmd: string
  todaySigned: boolean
  targetDate: string
  tiers: any[]
  base: number
}): null | {
  base: number
  prevStreak: number
  streak: number
  prevMonth: number
  monthSigned: number
  tiers: any[]
} {
  if (!options.targetDate || !options.calendarData) return null

  if (compareYmd(options.targetDate, options.todayYmd) < 0) return null

  const data = options.calendarData
  const viewedMonth = (data.month || options.displayMonthYm) as string
  let streak = data.continuousDays ?? 0
  let monthSigned = data.monthDays ?? 0

  const inViewedMonth = (ymd: string) => ymd.slice(0, 7) === viewedMonth

  if (options.targetDate === options.todayYmd && options.todaySigned) {
    const prevStreak = Math.max(0, streak - 1)
    const prevMonth = inViewedMonth(options.todayYmd) ? Math.max(0, monthSigned - 1) : monthSigned
    return {
      base: options.base,
      prevStreak,
      streak,
      prevMonth,
      monthSigned,
      tiers: options.tiers
    }
  }

  const path = iterYmdInclusive(options.todayYmd, options.targetDate)

  for (const dStr of path) {
    const prevStreak = streak
    const prevMonth = monthSigned

    if (dStr === options.todayYmd) {
      if (!options.todaySigned) {
        streak += 1
        if (inViewedMonth(dStr)) monthSigned += 1
      }
    } else if (compareYmd(dStr, options.todayYmd) > 0) {
      streak += 1
      if (inViewedMonth(dStr)) monthSigned += 1
    }

    if (dStr === options.targetDate) {
      return {
        base: options.base,
        prevStreak,
        streak,
        prevMonth,
        monthSigned,
        tiers: options.tiers
      }
    }
  }

  return null
}

export function projectedPointsBreakdownForDate(options: {
  calendarData: any | null
  displayMonthYm: string
  todayYmd: string
  todaySigned: boolean
  targetDate: string | null
  greedyPoints: boolean
  signedPointsByDate: Map<string, number>
  signedSet: Set<string>
  historicPastSignedBreakdownMap: Map<string, ProjectedBreakdown>
  tiers: any[]
  base: number
}): ProjectedBreakdown {
  const base = options.base
  if (!options.targetDate || !options.calendarData) return { base, continuous: 0, cumulative: 0 }

  if (options.signedSet.has(options.targetDate) && options.signedPointsByDate.has(options.targetDate)) {
    const total = options.signedPointsByDate.get(options.targetDate) ?? 0
    return { base: total, continuous: 0, cumulative: 0 }
  }

  if (compareYmd(options.targetDate, options.todayYmd) < 0) {
    const h = options.historicPastSignedBreakdownMap.get(options.targetDate)
    if (h) return h
    return { base, continuous: 0, cumulative: 0 }
  }

  const state = projectSignDayState({
    calendarData: options.calendarData,
    displayMonthYm: options.displayMonthYm,
    todayYmd: options.todayYmd,
    todaySigned: options.todaySigned,
    targetDate: options.targetDate,
    tiers: options.tiers,
    base: options.base
  })
  if (!state) return { base, continuous: 0, cumulative: 0 }

  const { continuous, cumulative } = tierDeltaByTypeOnSign(
    state.prevStreak,
    state.streak,
    state.prevMonth,
    state.monthSigned,
    state.tiers
  )
  return { base, continuous, cumulative }
}

export function projectedPointsForDate(options: {
  calendarData: any | null
  displayMonthYm: string
  todayYmd: string
  todaySigned: boolean
  targetDate: string | null
  greedyPoints: boolean
  signedPointsByDate: Map<string, number>
  signedSet: Set<string>
  historicPastSignedBreakdownMap: Map<string, ProjectedBreakdown>
  tiers: any[]
  base: number
}): number {
  const base = options.base
  if (!options.targetDate || !options.calendarData) return base

  if (options.signedSet.has(options.targetDate) && options.signedPointsByDate.has(options.targetDate)) {
    return options.signedPointsByDate.get(options.targetDate) ?? 0
  }

  if (!options.greedyPoints) return base

  if (compareYmd(options.targetDate, options.todayYmd) < 0) {
    const h = options.historicPastSignedBreakdownMap.get(options.targetDate)
    if (h) return h.base + h.continuous + h.cumulative
    return base
  }

  const state = projectSignDayState({
    calendarData: options.calendarData,
    displayMonthYm: options.displayMonthYm,
    todayYmd: options.todayYmd,
    todaySigned: options.todaySigned,
    targetDate: options.targetDate,
    tiers: options.tiers,
    base: options.base
  })
  if (!state) return base
  return state.base + tierDeltaOnSign(
    state.prevStreak,
    state.streak,
    state.prevMonth,
    state.monthSigned,
    state.tiers
  )
}
