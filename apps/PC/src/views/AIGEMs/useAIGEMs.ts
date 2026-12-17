import type { AIGEMsType } from '@valulu/enums'
import type { EventBusKey } from '@vueuse/core'
import { useEventBus } from '@vueuse/core'

const eventBusKey: EventBusKey<AIGEMsType> = Symbol('AIGEMs-layout')
const toHistoryKey = Symbol('to-history') as InjectionKey<() => void>

export function useAIGEMs() {
  const bus = useEventBus(eventBusKey)

  function onLayoutDialogOpen(callback: (type: AIGEMsType) => void) {
    bus.on(callback)
  }

  function openLayoutDialog(type: AIGEMsType) {
    bus.emit(type)
  }

  return {
    onLayoutDialogOpen,
    openLayoutDialog,
    toHistoryKey
  }
}
