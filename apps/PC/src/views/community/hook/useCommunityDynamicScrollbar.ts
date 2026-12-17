import type { Ref } from 'vue'
import { tryOnScopeDispose, useDebounceFn, useEventListener, useResizeObserver } from '@vueuse/core'
import { useCommunityScrollbarStore } from '@/stores/communityScrollbar'
import { useCommunityScrollbarBus } from './useCommunityScrollbarBus'

/** 与布局约定的 t-header 占位（px）；轨道位置以 `.layout-center-conent` 的 getBoundingClientRect 为准 */
export const COMMUNITY_SCROLLBAR_HEADER_OFFSET_PX = 72

const DEFAULT_SCROLLBAR_WIDTH = 10

export function useCommunityDynamicScrollbar(layoutRootRef: Ref<HTMLElement | null>) {
  const store = useCommunityScrollbarStore()
  const { onRelayout, offRelayout } = useCommunityScrollbarBus()

  function measureTrack() {
    const root = layoutRootRef.value
    if (!root) return
    const rect = root.getBoundingClientRect()
    store.applyTrackLayout({
      top: rect.top,
      left: rect.right - DEFAULT_SCROLLBAR_WIDTH,
      height: rect.height,
      width: DEFAULT_SCROLLBAR_WIDTH
    })
  }

  const debouncedMeasureTrack = useDebounceFn(measureTrack, 16)

  useResizeObserver(layoutRootRef, () => {
    debouncedMeasureTrack()
  })

  useEventListener(window, 'resize', () => {
    debouncedMeasureTrack()
  })

  const onBusRelayout = () => {
    nextTick(() => {
      debouncedMeasureTrack()
    })
  }

  onRelayout(onBusRelayout)

  tryOnScopeDispose(() => {
    offRelayout(onBusRelayout)
    store.reset()
  })

  onMounted(() => {
    nextTick(() => {
      measureTrack()
    })
  })
}
