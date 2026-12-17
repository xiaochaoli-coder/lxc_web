import type { ComputedRef, Ref } from 'vue'
import type { ScrollInfo, VirtualListProps, VisibleData } from './types'
import { useThrottleFn } from '@vueuse/core'

export function useVirtualScroll<T = any>(data: Ref<T[]>, props: VirtualListProps<T>) {
  const scrollTop = ref(0)
  const containerRef = ref<HTMLElement>()
  const containerHeight = ref(500) // 默认高度

  // 更新容器高度
  const updateContainerHeight = () => {
    if (typeof props.height === 'number') {
      containerHeight.value = props.height
    } else if (containerRef.value) {
      containerHeight.value = containerRef.value.clientHeight || 500
    }
  }

  // 计算可视区域数据
  const visibleData: ComputedRef<VisibleData<T>> = computed(() => {
    const { itemHeight, bufferSize = 2 } = props
    const list = data.value || []
    const totalHeight = list.length * itemHeight
    const height = containerHeight.value

    // 计算起始和结束索引
    const startIndex = Math.max(0, Math.floor(scrollTop.value / itemHeight) - bufferSize)
    const visibleCount = Math.ceil(height / itemHeight)
    const endIndex = Math.min(startIndex + visibleCount + bufferSize * 2, list.length)

    return {
      items: list.slice(startIndex, endIndex),
      startIndex,
      endIndex,
      totalHeight,
      offsetY: startIndex * itemHeight
    }
  })

  // 节流处理滚动事件
  const handleScroll = useThrottleFn((event: Event) => {
    const target = event.target as HTMLElement
    scrollTop.value = target.scrollTop
  }, 16) // 约60fps

  // 滚动方法
  const scrollTo = (top: number, behavior: ScrollBehavior = 'smooth') => {
    if (containerRef.value) {
      containerRef.value.scrollTo({ top, behavior })
    }
  }

  const scrollToTop = (behavior: ScrollBehavior = 'smooth') => {
    scrollTo(0, behavior)
  }

  const scrollToBottom = (behavior: ScrollBehavior = 'smooth') => {
    if (containerRef.value) {
      const { scrollHeight, clientHeight } = containerRef.value
      scrollTo(scrollHeight - clientHeight, behavior)
    }
  }

  // 获取滚动信息
  const getScrollInfo = (): ScrollInfo => {
    if (!containerRef.value) {
      return { scrollTop: 0, scrollHeight: 0, clientHeight: 0 }
    }
    const { scrollTop, scrollHeight, clientHeight } = containerRef.value
    return { scrollTop, scrollHeight, clientHeight }
  }

  return {
    scrollTop,
    containerRef,
    visibleData,
    handleScroll,
    scrollTo,
    scrollToTop,
    scrollToBottom,
    getScrollInfo,
    updateContainerHeight
  }
}
