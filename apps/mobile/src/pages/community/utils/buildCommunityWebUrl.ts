const WEB_BASE_URL = import.meta.env.VITE_WEB_URL

export function encodeQueryString(query: Record<string, string | undefined>) {
  const parts: string[] = []
  for (const [key, value] of Object.entries(query)) {
    if (!value) continue
    parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
  }
  return parts.join('&')
}

export function parseQueryString(search: string) {
  const query: Record<string, string> = {}
  const raw = search.startsWith('?') ? search.slice(1) : search
  if (!raw) return query

  for (const segment of raw.split('&')) {
    if (!segment) continue
    const eqIndex = segment.indexOf('=')
    if (eqIndex === -1) {
      query[decodeURIComponent(segment)] = ''
      continue
    }
    query[decodeURIComponent(segment.slice(0, eqIndex))] = decodeURIComponent(segment.slice(eqIndex + 1))
  }
  return query
}

export function buildCommunityWebUrl(path: string, query?: Record<string, string | undefined>) {
  const normalized = path.startsWith('/') ? path : `/${path}`
  if (!query) {
    return `${WEB_BASE_URL}${normalized}`
  }

  const queryString = encodeQueryString(query)
  return `${WEB_BASE_URL}${normalized}${queryString ? `?${queryString}` : ''}`
}
