export function readRouteQuery(route: { query?: Record<string, unknown> }, key: string) {
  const raw = route.query?.[key]
  if (!raw) return ''
  const value = String(Array.isArray(raw) ? raw[0] : raw)
  if (!value) return ''
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}
