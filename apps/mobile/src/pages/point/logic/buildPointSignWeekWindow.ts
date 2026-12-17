import { addDaysYmd } from './utils'

export type PointSignWeekLayout = 'centered'

const DAYS_BEFORE_TODAY = 3
const DAYS_AFTER_TODAY = 3

/** App 7 日周历：以今日为中心，向前 3 天、向后 3 天。 */
export function buildPointSignWeekWindow(today: string) {
  const dates: string[] = []
  for (let offset = -DAYS_BEFORE_TODAY; offset <= DAYS_AFTER_TODAY; offset++) {
    dates.push(addDaysYmd(today, offset))
  }
  return {
    dates,
    todayIndex: DAYS_BEFORE_TODAY,
    layout: 'centered' as PointSignWeekLayout
  }
}
