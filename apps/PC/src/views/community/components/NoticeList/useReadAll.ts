import type { EventBusKey } from '@vueuse/core'
import { useEventBus } from '@vueuse/core'

interface Option {}

const eventBusKey: EventBusKey<Option> = Symbol('readAll')

export function useReadAll() {
  const bus = useEventBus(eventBusKey)

  function onReadAll(callback: (data: Option) => void) {
    bus.on(callback)
  }

  function readAll(data: Option) {
    bus.emit(data)
  }

  return {
    onReadAll,
    readAll
  }
}
