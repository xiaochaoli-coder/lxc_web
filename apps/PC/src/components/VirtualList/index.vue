<script setup lang="ts" generic="T = any">
import type { VirtualListEmits, VirtualListExpose, VirtualListProps } from './types'
import { useDebounceFn, useResizeObserver } from '@vueuse/core'
import Empty from '@/components/Empty/index.vue'
import { $t } from '@/utils'
import { useVirtualScroll } from './hooks'

const props = withDefaults(defineProps<VirtualListProps<T>>(), {
  height: '100%',
  loading: false,
  finished: false,
  threshold: 100,
  showEmpty: true,
  bufferSize: 2,
  fullDataMode: false
})

const emit = defineEmits<VirtualListEmits>()

const { containerRef, visibleData, handleScroll, scrollTo, scrollToTop, getScrollInfo, updateContainerHeight } = useVirtualScroll<any>(toRef(props, 'data'), props)

// 容器样式
const containerStyle = computed(() => ({
  height: typeof props.height === 'number' ? `${props.height}px` : props.height
}))

// 显示状态计算
const shouldShowEmpty = computed(() => props.showEmpty && !props.loading && props.data.length === 0)
const shouldShowLoadMore = computed(() => props.data.length > 0 && props.loading && !props.finished)
const shouldShowFinished = computed(() => {
  if (props.fullDataMode) return props.data.length > 0
  return props.data.length > 0 && !props.loading && props.finished
})

// 检查是否到达底部
function isReachBottom() {
  const { scrollTop, scrollHeight, clientHeight } = getScrollInfo()
  return scrollHeight - scrollTop - clientHeight <= (props.threshold || 100)
}

// 检测内容高度不足一屏时主动加载
const checkAndLoadMore = useDebounceFn(() => {
  if (props.fullDataMode || props.loading || props.finished || !containerRef.value) return
  const { scrollHeight, clientHeight } = containerRef.value
  if (scrollHeight <= clientHeight + 1) {
    emit('reachBottom')
  }
}, 50)

// 处理滚动事件
function onScroll(event: Event) {
  handleScroll(event)
  emit('scroll', getScrollInfo())
  if (!props.fullDataMode && isReachBottom() && !props.loading && !props.finished) {
    emit('reachBottom')
  }
}

// 监听容器大小变化（包括窗口大小变化导致的容器尺寸改变）
useResizeObserver(containerRef, () => {
  updateContainerHeight()
  checkAndLoadMore()
})

// 监听数据和状态变化
watch(
  () => [props.data.length, props.loading, props.finished],
  () => {
    if (!props.loading && !props.finished) {
      nextTick(checkAndLoadMore)
    }
  },
  { flush: 'post' }
)

onMounted(checkAndLoadMore)

defineExpose<VirtualListExpose>({ scrollTo, scrollToTop, getScrollInfo })
</script>

<template>
  <div class="virtual-list" :style="containerStyle">
    <div v-if="shouldShowEmpty" class="virtual-list__empty">
      <slot name="empty">
        <Empty :description="emptyText" />
      </slot>
    </div>

    <div v-else ref="containerRef" class="virtual-list__container" @scroll="onScroll">
      <div class="virtual-list__placeholder" :style="{ height: `${visibleData.totalHeight}px` }">
        <div class="virtual-list__content" :style="{ transform: `translateY(${visibleData.offsetY}px)` }">
          <div v-for="(item, index) in visibleData.items" :key="item[dataKey]" class="virtual-list__item" :style="{ height: `${itemHeight}px` }">
            <slot :item="item" :index="visibleData.startIndex + index" />
          </div>
        </div>
      </div>

      <div v-if="shouldShowLoadMore" class="virtual-list__load-more">
        <slot name="loading">
          <div class="loading-content">
            {{ $t('common.loading') }}
          </div>
        </slot>
      </div>

      <div v-else-if="shouldShowFinished" class="virtual-list__finished">
        <slot name="finished">
          <div class="finished-content">
            {{ $t('common.noMoreData') }}
          </div>
        </slot>
      </div>
    </div>
  </div>
</template>

<style scoped lang="less">
@import '@/styles/mixin.less';

.virtual-list {
  position: relative;
  width: 100%;
  overflow: hidden;

  &__container {
    width: 100%;
    height: 100%;
    overflow-y: auto;
    overflow-x: hidden;
    position: relative;
    .scrollbar();
  }

  &__placeholder {
    position: relative;
    width: 100%;
  }

  &__content {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    will-change: transform;
  }

  &__item {
    width: 100%;
    box-sizing: border-box;
  }

  &__empty {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
    min-height: 200px;
  }

  &__load-more,
  &__finished {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px 0;
    font-size: 14px;
    color: var(--td-text-color-secondary);
  }

  &__finished {
    .finished-content {
      color: var(--td-text-color-placeholder);
    }
  }
}
</style>
