<script setup lang="ts">
import { useCommunityScrollbarStore } from '@/stores/communityScrollbar'

const store = useCommunityScrollbarStore()
const trackRef = useTemplateRef<HTMLDivElement>('track')

let thumbDragStartY = 0
let thumbDragStartScrollTop = 0

function onThumbPointerDown(event: PointerEvent) {
  event.preventDefault()
  event.stopPropagation()
  const pointerId = event.pointerId
  const thumbEl = event.currentTarget as HTMLElement
  try {
    thumbEl.setPointerCapture(pointerId)
  } catch {
    return
  }

  thumbDragStartY = event.clientY
  thumbDragStartScrollTop = store.scrollTop

  function onMove(ev: PointerEvent) {
    const travel = store.trackHeightPx - store.thumbHeightPx
    const maxScroll = store.maxScroll
    if (travel <= 0 || !maxScroll) return
    const deltaY = ev.clientY - thumbDragStartY
    const deltaScroll = (deltaY / travel) * maxScroll
    store.seekScrollTop(thumbDragStartScrollTop + deltaScroll)
  }

  function onUp() {
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('pointerup', onUp)
    try {
      thumbEl.releasePointerCapture(pointerId)
    } catch {
    }
  }

  window.addEventListener('pointermove', onMove)
  window.addEventListener('pointerup', onUp)
}

function onTrackPointerDown(event: PointerEvent) {
  const target = event.target as HTMLElement | null
  if (target?.classList.contains('dynamic-scrollbar__thumb')) return

  const track = trackRef.value
  if (!track || !store.showThumb) return

  const rect = track.getBoundingClientRect()
  const clickY = event.clientY - rect.top
  const thumbH = store.thumbHeightPx
  const travel = store.trackHeightPx - thumbH
  const maxScroll = store.maxScroll
  if (travel <= 0 || !maxScroll) return

  const thumbTop = Math.min(travel, Math.max(0, clickY - thumbH / 2))
  const nextScrollTop = (thumbTop / travel) * maxScroll
  store.seekScrollTop(nextScrollTop)
}
</script>

<template>
  <div
    v-if="store.attached && store.showThumb"
    class="dynamic-scrollbar"
    :style="{
      top: `${store.trackTopPx}px`,
      left: `${store.trackLeftPx}px`,
      width: `${store.scrollbarWidthPx}px`,
      height: `${store.trackHeightPx}px`,
    }"
  >
    <div
      ref="track"
      class="dynamic-scrollbar__track"
      @pointerdown="onTrackPointerDown"
    >
      <div
        class="dynamic-scrollbar__thumb"
        :style="{
          height: `${store.thumbHeightPx}px`,
          transform: `translateY(${store.thumbOffsetPx}px)`,
        }"
        @pointerdown="onThumbPointerDown"
      />
    </div>
  </div>
</template>

<style scoped lang="less">
/* thumb 视觉与 @/styles/mixin.less 中 .scrollbar 默认样式一致（webkit 伪元素无法用于 div，故平移为实体节点） */
.dynamic-scrollbar {
  position: fixed;
  z-index: 35;
  pointer-events: none;
}

.dynamic-scrollbar__track {
  position: relative;
  width: 100%;
  height: 100%;
  pointer-events: auto;
}

.dynamic-scrollbar__thumb {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  box-sizing: border-box;
  border: 2px solid transparent;
  background-clip: content-box;
  background-color: var(--td-scrollbar-color);
  border-radius: 15px;
  cursor: grab;
  touch-action: none;

  &:active {
    cursor: grabbing;
  }
}
</style>
