<script setup lang="ts">
interface Props {
  lowerThreshold?: number
  scrollBar?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  lowerThreshold: 50,
  scrollBar: true
})

const emit = defineEmits<{
  scrollToBottom: []
  scroll: [event: Event]
}>()

const scrollContainerRef = useTemplateRef<HTMLDivElement>('scrollContainer')
const isNearBottom = ref(false)

// 检查是否接近底部
function checkIsNearBottom(scrollTop: number, scrollHeight: number, clientHeight: number) {
  return scrollTop + clientHeight >= scrollHeight - props.lowerThreshold
}

// 处理滚动事件
function handleScroll(event: Event) {
  if (!scrollContainerRef.value) return
  
  const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.value

  emit('scroll', event)
  
  // 检查是否接近底部
  const nearBottom = checkIsNearBottom(scrollTop, scrollHeight, clientHeight)
  
  if (nearBottom && !isNearBottom.value) {
    isNearBottom.value = true
    emit('scrollToBottom')
  } else if (!nearBottom && isNearBottom.value) {
    isNearBottom.value = false
  }
}

// 滚动到指定位置
function scrollTo(options: { top?: number, left?: number, behavior?: ScrollBehavior }) {
  if (scrollContainerRef.value) {
    scrollContainerRef.value.scrollTo(options)
  }
}

// 滚动到底部
function scrollToBottom(behavior: ScrollBehavior = 'smooth') {
  if (scrollContainerRef.value) {
    const { scrollHeight, clientHeight } = scrollContainerRef.value
    scrollTo({ top: scrollHeight - clientHeight, behavior })
  }
}

// 滚动到顶部
function scrollToTop(behavior: ScrollBehavior = 'smooth') {
  scrollTo({ top: 0, behavior })
}

// 获取滚动位置信息
function getScrollPosition() {
  if (!scrollContainerRef.value) {
    return { scrollTop: 0, scrollHeight: 0, clientHeight: 0 }
  }
  
  const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.value
  return { scrollTop, scrollHeight, clientHeight }
}

// 检查当前是否在底部
function isAtBottom() {
  const position = getScrollPosition()
  return checkIsNearBottom(position.scrollTop, position.scrollHeight, position.clientHeight)
}

// 立即检查滚动位置
function checkScrollPosition() {
  if (scrollContainerRef.value) {
    const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.value
    const nearBottom = checkIsNearBottom(scrollTop, scrollHeight, clientHeight)
    
    if (nearBottom && !isNearBottom.value) {
      isNearBottom.value = true
      emit('scrollToBottom')
    }
    isNearBottom.value = nearBottom
  }
}

onMounted(() => {
  // 组件挂载后立即检查滚动位置
  checkScrollPosition()
})

// 暴露方法给模板使用
defineExpose({
  scrollTo,
  scrollToBottom,
  scrollToTop,
  getScrollPosition,
  isAtBottom,
  checkScrollPosition,
  /** 滚动容器 DOM，用于外层滚轮转发等场景 */
  getScrollRoot: () => scrollContainerRef.value ?? undefined
})
</script>

<template>
  <div
    ref="scrollContainer"
    class="scroll-view"
    :class="{ 'scroll-view__bar': props.scrollBar }"
    @scroll="handleScroll"
  >
    <slot />
  </div>
</template>

<style scoped lang="less">
@import '@/styles/mixin.less';

.scroll-view {
  overflow-y: auto;
  overflow-x: hidden;
  position: relative;
  -webkit-overflow-scrolling: touch;
  &__bar {
    .scrollbar();
  }
}
</style>
