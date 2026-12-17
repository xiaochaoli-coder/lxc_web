import type { AntiCrawlerKeyboardStats } from '@valulu/api/antiCrawler'
import { getInputFieldKey } from '../helpers'

let inputCount = 0
let keyDownCount = 0
const inputFields = new Set<string>()
let started = false

function onInput(event: Event) {
  inputCount++
  inputFields.add(getInputFieldKey(event.target))
}

function onKeyDown() {
  keyDownCount++
}

export function startKeyboardCollector() {
  if (started) {
    return
  }

  started = true
  document.addEventListener('input', onInput, { passive: true })
  document.addEventListener('keydown', onKeyDown, { passive: true })
}

export function stopKeyboardCollector() {
  if (!started) {
    return
  }

  started = false
  document.removeEventListener('input', onInput)
  document.removeEventListener('keydown', onKeyDown)
}

export function resetKeyboardCollector() {
  inputCount = 0
  keyDownCount = 0
  inputFields.clear()
}

export function getKeyboardStats(): AntiCrawlerKeyboardStats {
  return {
    inputCount,
    keyDownCount,
    inputFieldCount: inputFields.size
  }
}
