/**
 * 与 SignCalendar `parseSignedDatesFromApi` 一致，供五格条展示实得积分。
 */
export function parseSignedDatesToPointsMap(raw: unknown, fallbackBase: number): Map<string, number> {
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
