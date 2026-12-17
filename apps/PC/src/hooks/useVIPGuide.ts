import type { EventBusKey } from '@vueuse/core'
import { useEventBus } from '@vueuse/core'

const VIPGuideEventBusKey: EventBusKey<undefined> = Symbol('VIP-guide')

export function useVIPGuide() {
  const VIPGuideBus = useEventBus(VIPGuideEventBusKey)

  function onOpen(callback: () => void) {
    VIPGuideBus.on(callback)
  }

  function open() {
    VIPGuideBus.emit()
  }

  return {
    onOpen,
    open
  }
}
