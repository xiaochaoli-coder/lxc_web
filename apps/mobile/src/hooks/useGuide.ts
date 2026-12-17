import type { Guide } from '@valulu/guide/types'
import type { EventBusKey } from '@vueuse/core'
import { useEventBus } from '@vueuse/core'

const eventBusKey: EventBusKey<Guide> = Symbol('guide-modal')

export function useGuide() {
  const bus = useEventBus(eventBusKey)

  function setupGuide(callback: (guide: Guide, title?: string) => void) {
    return bus.on(callback)
  }

  function openGuide(guide: Guide, title?: string) {
    bus.emit(guide, title)
  }

  return {
    setupGuide,
    openGuide
  }
}
