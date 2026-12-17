import type { EventBusKey } from '@vueuse/core'
import { useEventBus } from '@vueuse/core'

const eventBusKey: EventBusKey<string> = Symbol('vip-guide-modal-landscape')

export function useGuideLandScape() {
  const bus = useEventBus(eventBusKey)

  function setupGuideLandScape(callback: () => void) {
    return bus.on(callback)
  }

  function openGuideLandScape() {
    bus.emit()
  }

  return {
    setupGuideLandScape,
    openGuideLandScape
  }
}
