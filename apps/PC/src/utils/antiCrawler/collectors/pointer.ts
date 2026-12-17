import type { AntiCrawlerMouseStats } from '@valulu/api/antiCrawler'

let moveCount = 0
let moveDistance = 0
const activeSecondMarks = new Set<number>()
let lastX = 0
let lastY = 0
let started = false

function onMouseMove(event: MouseEvent) {
  moveCount++

  if (lastX || lastY) {
    const dx = event.clientX - lastX
    const dy = event.clientY - lastY
    moveDistance += Math.round(Math.hypot(dx, dy))
  }

  lastX = event.clientX
  lastY = event.clientY
  activeSecondMarks.add(Math.floor(Date.now() / 1000))
}

export function startPointerCollector() {
  if (started) {
    return
  }

  started = true
  document.addEventListener('mousemove', onMouseMove, { passive: true })
}

export function stopPointerCollector() {
  if (!started) {
    return
  }

  started = false
  document.removeEventListener('mousemove', onMouseMove)
}

export function resetPointerCollector() {
  moveCount = 0
  moveDistance = 0
  activeSecondMarks.clear()
  lastX = 0
  lastY = 0
}

export function getPointerStats(): AntiCrawlerMouseStats {
  return {
    moveCount,
    moveDistance,
    activeSeconds: activeSecondMarks.size
  }
}
