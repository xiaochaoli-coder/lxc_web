import { useDraggable, useElementBounding, useWindowSize, watchDebounced } from '@vueuse/core'
import { floatingToolLayoutConfig } from './config'

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

export function useFloatingDock(target: Readonly<Ref<HTMLElement | null>>) {
  const { width: viewportWidth, height: viewportHeight } = useWindowSize({ includeScrollbar: false })
  const bounds = useElementBounding(target)
  const movedDistance = ref(0)
  const startPosition = ref({ x: 0, y: 0 })

  const draggable = useDraggable(target, {
    initialValue: {
      x: 0,
      y: 0
    },
    preventDefault: true,
    onStart(position) {
      startPosition.value = position
      movedDistance.value = 0
    },
    onMove(position) {
      movedDistance.value = Math.hypot(position.x - startPosition.value.x, position.y - startPosition.value.y)
    },
    onEnd() {
      keepInsideViewport()
    }
  })

  const wasDragged = computed(() => movedDistance.value > 4)

  function keepInsideViewport() {
    const width = bounds.width.value || floatingToolLayoutConfig.launcherSize
    const height = bounds.height.value || floatingToolLayoutConfig.launcherSize
    const padding = floatingToolLayoutConfig.viewportPadding
    draggable.x.value = clamp(draggable.x.value, padding, viewportWidth.value - width - padding)
    draggable.y.value = clamp(draggable.y.value, padding, viewportHeight.value - height - padding)
  }

  onMounted(async () => {
    await nextTick()
    draggable.x.value = viewportWidth.value - floatingToolLayoutConfig.launcherSize - floatingToolLayoutConfig.viewportPadding
    draggable.y.value = Math.round((viewportHeight.value - floatingToolLayoutConfig.launcherSize) / 2)
    keepInsideViewport()
  })

  watchDebounced([viewportWidth, viewportHeight], keepInsideViewport, { debounce: 80 })

  return {
    ...draggable,
    wasDragged,
    keepInsideViewport,
    bounds,
    viewportWidth,
    viewportHeight
  }
}
