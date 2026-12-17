import dayjs from 'dayjs'

export function formateMiniDate(date?: string | number | Date) {
  if (!date) return '--:--'
  const time = dayjs(Number(date))
  if (time.isSame(dayjs(), 'day')) {
    return time.format('HH:mm')
  } else if (time.isSame(dayjs(), 'year')) {
    return time.format('MM/DD HH:mm')
  } else {
    return time.format('YYYY/MM/DD')
  }
}
