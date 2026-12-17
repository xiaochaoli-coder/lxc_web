export function pad2(num: number) {
  return String(num).padStart(2, '0')
}

export function formatYyyyMm(year: number, monthIndex0: number) {
  return `${year}-${pad2(monthIndex0 + 1)}`
}

export function compareYmd(a: string, b: string) {
  if (a === b) return 0
  return a < b ? -1 : 1
}

export function addDaysYmd(ymd: string, deltaDays: number) {
  const [year, month, day] = ymd.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  date.setDate(date.getDate() + deltaDays)
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`
}

export function formatMmDd(ymd: string) {
  const parts = ymd.split('-')
  if (parts.length !== 3) return ymd
  return `${parts[1]}/${parts[2]}`
}

export function todayYmd() {
  const date = new Date()
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`
}
