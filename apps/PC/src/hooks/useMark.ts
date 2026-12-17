import type { EventBusKey } from '@vueuse/core'
import { useEventBus } from '@vueuse/core'

interface MarkData {
  favor: boolean
  keyword?: number | string
  symbol?: string
}

const eventBusKey: EventBusKey<MarkData> = Symbol('mark')

export function useMark() {
  const bus = useEventBus(eventBusKey)

  function onMarkChange(callback: (data: MarkData) => void) {
    bus.on(callback)
  }

  function markChange(data: MarkData) {
    bus.emit(data)
  }

  return {
    onMarkChange,
    markChange
  }
}
