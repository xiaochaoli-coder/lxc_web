import { useWindowSize } from '@vueuse/core'
import { useSidebarLayout } from './useSidebarLayout'

/**
 * ValueClaw 全屏页壳层：以视口宽度驱动侧栏响应式，无浮窗拖拽/缩放/z-index。
 */
export function usePageShell(containerWidth?: Ref<number>) {
  const { width } = useWindowSize({ includeScrollbar: false })
  const dialogWidth = computed(() => {
    const resolvedContainerWidth = containerWidth?.value ?? 0
    return resolvedContainerWidth > 0 ? resolvedContainerWidth : width.value
  })
  const sidebar = useSidebarLayout(dialogWidth)

  return {
    dialogWidth,
    ...sidebar
  }
}
