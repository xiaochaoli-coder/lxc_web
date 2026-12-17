export function pad2(n: number) {
  return String(n).padStart(2, '0')
}

export function formatYyyyMm(year: number, monthIndex0: number) {
  return `${year}-${pad2(monthIndex0 + 1)}`
}

export function compareYmd(a: string, b: string) {
  if (a === b) return 0
  return a < b ? -1 : 1
}

export function addDaysYmd(ymd: string, deltaDays: number) {
  const [y, m, d] = ymd.split('-').map(Number)
  const t = new Date(y, m - 1, d)
  t.setDate(t.getDate() + deltaDays)
  return `${t.getFullYear()}-${pad2(t.getMonth() + 1)}-${pad2(t.getDate())}`
}
