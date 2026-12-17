import type { EventBusKey } from '@vueuse/core'
import { useEventBus } from '@vueuse/core'

const ForcePromptEventBusKey: EventBusKey<undefined> = Symbol('force-prompt')

export function useForcePrompt() {
  const ForcePromptBus = useEventBus(ForcePromptEventBusKey)

  function onOpen(callback: () => void) {
    ForcePromptBus.on(callback)
  }

  function open() {
    ForcePromptBus.emit()
  }

  return {
    onOpen,
    open
  }
}
