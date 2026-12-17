import type { AntiCrawlerApiStats } from '@valulu/api/antiCrawler'
import { ANTI_CRAWLER_REPORT_PATH } from '../constants'
import { normalizeApiPath } from '../helpers'

interface ApiItemState {
  method: string
  path: string
  count: number
  successCount: number
  failCount: number
}

const items = new Map<string, ApiItemState>()
let totalCount = 0

export function recordApiCall(method: string, url: string, success: boolean) {
  const path = normalizeApiPath(url)
  if (path.includes(ANTI_CRAWLER_REPORT_PATH)) {
    return
  }

  const normalizedMethod = method.toUpperCase()
  const key = `${normalizedMethod}:${path}`
  const existing = items.get(key)

  if (existing) {
    existing.count++
    if (success) {
      existing.successCount++
    } else {
      existing.failCount++
    }
  } else {
    items.set(key, {
      method: normalizedMethod,
      path,
      count: 1,
      successCount: success ? 1 : 0,
      failCount: success ? 0 : 1
    })
  }

  totalCount++
}

export function resetApiCollector() {
  items.clear()
  totalCount = 0
}

export function getApiStats(): AntiCrawlerApiStats {
  return {
    totalCount,
    items: Array.from(items.values())
  }
}
