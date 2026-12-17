import type { AntiCrawlerClickStats } from '@valulu/api/antiCrawler'
import { getTargetKey } from '../helpers'

let count = 0
const targets = new Set<string>()
let started = false

function onClick(event: MouseEvent) {
  count++
  targets.add(getTargetKey(event.target))
}

export function startClickCollector() {
  if (started) {
    return
  }

  started = true
  document.addEventListener('click', onClick, { passive: true })
}

export function stopClickCollector() {
  if (!started) {
    return
  }

  started = false
  document.removeEventListener('click', onClick)
}

export function resetClickCollector() {
  count = 0
  targets.clear()
}

export function getClickStats(): AntiCrawlerClickStats {
  return {
    count,
    targetCount: targets.size
  }
}
