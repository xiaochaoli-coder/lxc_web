import type { EventBusKey } from '@vueuse/core'
import { useEventBus } from '@vueuse/core'

export type CommunityScrollbarRelayoutReason = 'content' | 'resize'

const communityScrollbarRelayoutKey: EventBusKey<CommunityScrollbarRelayoutReason | undefined> = Symbol('community-scrollbar-relayout')

// 社区滚动条布局重新计算总线
export function useCommunityScrollbarBus() {
  const bus = useEventBus(communityScrollbarRelayoutKey)

  function requestRelayout(reason?: CommunityScrollbarRelayoutReason) {
    bus.emit(reason)
  }

  function onRelayout(callback: (reason?: CommunityScrollbarRelayoutReason) => void) {
    bus.on(callback)
  }

  function offRelayout(callback: (reason?: CommunityScrollbarRelayoutReason) => void) {
    bus.off(callback)
  }

  return {
    requestRelayout,
    onRelayout,
    offRelayout
  }
}
