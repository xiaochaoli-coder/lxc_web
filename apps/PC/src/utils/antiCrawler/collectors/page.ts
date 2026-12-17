import type { AntiCrawlerPageStats } from '@valulu/api/antiCrawler'

let isVisible = typeof document !== 'undefined'
  ? document.visibilityState !== 'hidden'
  : true
let lastChangeTime = Date.now()
let visibleSeconds = 0
let hiddenSeconds = 0
let visibilityChangeCount = 0
let started = false

function flushElapsed(now = Date.now()) {
  const elapsedSeconds = Math.max(0, Math.floor((now - lastChangeTime) / 1000))
  if (isVisible) {
    visibleSeconds += elapsedSeconds
  } else {
    hiddenSeconds += elapsedSeconds
  }
  lastChangeTime = now
}

function onVisibilityChange() {
  flushElapsed()
  visibilityChangeCount++
  isVisible = document.visibilityState !== 'hidden'
}

export function startPageCollector() {
  if (started || typeof document === 'undefined') {
    return
  }

  started = true
  isVisible = document.visibilityState !== 'hidden'
  lastChangeTime = Date.now()
  document.addEventListener('visibilitychange', onVisibilityChange)
}

export function stopPageCollector() {
  if (!started || typeof document === 'undefined') {
    return
  }

  started = false
  document.removeEventListener('visibilitychange', onVisibilityChange)
}

export function resetPageCollector() {
  flushElapsed()
  visibleSeconds = 0
  hiddenSeconds = 0
  visibilityChangeCount = 0
  isVisible = typeof document !== 'undefined'
    ? document.visibilityState !== 'hidden'
    : true
  lastChangeTime = Date.now()
}

export function getPageStats(): AntiCrawlerPageStats {
  flushElapsed()
  return {
    visibleSeconds,
    hiddenSeconds,
    visibilityChangeCount
  }
}

export function notifyPageHidden() {
  if (!started) {
    return
  }

  flushElapsed()
  if (isVisible) {
    visibilityChangeCount++
    isVisible = false
  }
}

export function notifyPageVisible() {
  if (!started) {
    return
  }

  flushElapsed()
  if (!isVisible) {
    visibilityChangeCount++
    isVisible = true
  }
}
