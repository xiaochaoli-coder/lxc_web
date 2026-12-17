import type { AntiCrawlerBehaviorPayload } from '@valulu/api/antiCrawler'
import { getApiStats, resetApiCollector } from './collectors/api'
import { getClickStats, resetClickCollector } from './collectors/click'
import { getKeyboardStats, resetKeyboardCollector } from './collectors/keyboard'
import { getPageStats, resetPageCollector } from './collectors/page'
import { getPointerStats, resetPointerCollector } from './collectors/pointer'
import { WINDOW_SECONDS } from './constants'

export function buildBehaviorPayload(): AntiCrawlerBehaviorPayload {
  return {
    windowSeconds: WINDOW_SECONDS,
    mouse: getPointerStats(),
    keyboard: getKeyboardStats(),
    click: getClickStats(),
    api: getApiStats(),
    page: getPageStats(),
    ext: {}
  }
}

export function resetAllCollectors() {
  resetPointerCollector()
  resetKeyboardCollector()
  resetClickCollector()
  resetApiCollector()
  resetPageCollector()
}
