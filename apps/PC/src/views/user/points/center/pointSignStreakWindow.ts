import { addDaysYmd, pad2 } from '@/views/user/points/center/utils'

export type PointSignStreakLayout = 'monthBand' | 'centered' | 'forward'

/**
 * 侧栏/日历顶部五格：连续则今日居中(第3格)；断签则今日本格为第1格；
 * 新自然月且今日为 1–5 号：本页展示当月 1–5 日，今日本格在对应日序号上。
 */
export function buildPointSignStreakWindow(
  now: Date,
  signedYmdSet: Set<string>
): { dates: string[], todayIndex: number, layout: PointSignStreakLayout } {
  const y = now.getFullYear()
  const m = now.getMonth()
  const d = now.getDate()
  const monthStr = pad2(m + 1)
  const todayYmd = `${y}-${monthStr}-${pad2(d)}`
  const yesterdayYmd = addDaysYmd(todayYmd, -1)
  const yesterdaySigned = signedYmdSet.has(yesterdayYmd)

  if (d <= 5) {
    const dates: string[] = []
    for (let dayNum = 1; dayNum <= 5; dayNum++) {
      dates.push(`${y}-${monthStr}-${pad2(dayNum)}`)
    }
    return {
      dates,
      todayIndex: d - 1,
      layout: 'monthBand'
    }
  }

  if (yesterdaySigned) {
    const dates: string[] = []
    for (let k = -2; k <= 2; k++) {
      dates.push(addDaysYmd(todayYmd, k))
    }
    return {
      dates,
      todayIndex: 2,
      layout: 'centered'
    }
  }

  const dates: string[] = []
  for (let k = 0; k < 5; k++) {
    dates.push(addDaysYmd(todayYmd, k))
  }
  return {
    dates,
    todayIndex: 0,
    layout: 'forward'
  }
}

/** 与 SignCalendar 一致：用 signedDates 构建「有签日」集合（仅日期 presence） */
export function signedPresenceSetFromCalendar(signedRaw: unknown): Set<string> {
  const out = new Set<string>()
  if (!Array.isArray(signedRaw)) return out
  for (const item of signedRaw) {
    if (typeof item === 'string') {
      out.add(item)
      continue
    }
    if (item && typeof item === 'object' && typeof (item as { date?: string }).date === 'string') {
      out.add((item as { date: string }).date)
    }
  }
  return out
}
