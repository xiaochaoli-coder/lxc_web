import type { CapitalFlow } from '@valulu/enums'
import type { EventBusKey } from '@vueuse/core'
import { useEventBus } from '@vueuse/core'

const eventBusKey: EventBusKey<CapitalFlow> = Symbol('whale-flow-layout')

export function useWhaleFlow() {
  const bus = useEventBus(eventBusKey)

  function onLayoutDialogOpen(callback: (type: CapitalFlow) => void) {
    bus.on(callback)
  }

  function openLayoutDialog(type: CapitalFlow) {
    bus.emit(type)
  }

  return {
    onLayoutDialogOpen,
    openLayoutDialog
  }
}
