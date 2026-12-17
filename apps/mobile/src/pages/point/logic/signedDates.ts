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

export function parseSignedPointsMap(signedRaw: unknown, fallbackBase: number): Map<string, number> {
  const map = new Map<string, number>()
  if (!Array.isArray(signedRaw)) return map
  for (const item of signedRaw) {
    if (typeof item === 'string') {
      map.set(item, fallbackBase)
      continue
    }
    if (item && typeof item === 'object' && typeof (item as { date?: string }).date === 'string') {
      const record = item as { date: string, points?: number }
      const points = record.points == null ? fallbackBase : (Number(record.points) || 0)
      map.set(record.date, points)
    }
  }
  return map
}
