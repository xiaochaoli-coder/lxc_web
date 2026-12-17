<script setup lang="ts">
import { getNodesBoundingClientRect, rpx2px, scrollHorizontalToCenter } from '@/utils/mobile'

defineOptions({
  name: 'TagTabs'
})

const props = withDefaults(defineProps<Props>(), {
  options: () => [],
  size: 'medium'
})

type Size = 'small' | 'medium'

interface Props {
  options?: Array<{
    label: string
    value: string | number
  }>
  size?: Size
}

type Option = NonNullable<Props['options']>[number]

const modelValue = defineModel<string | number>()

const ITEM_GAP_RPX = 32

const fontClass = computed(() => props.size === 'small' ? 'text-caption-2' : 'text-caption-2b')

const id = useId()
const scrollLeft = ref(0)
const indicator = reactive({
  width: 0,
  left: 0
})

const indicatorStyle = computed(() => ({
  width: `${indicator.width}px`,
  transform: `translateX(${indicator.left}px)`
}))

async function updateIndicator() {
  await nextTick()
  if (!props.options.length || modelValue.value === undefined) return

  const index = props.options.findIndex(item => item.value === modelValue.value)
  if (index < 0) return

  const nodes = await getNodesBoundingClientRect(`#${id} .tag-tabs-item`)
  if (!nodes?.length) return

  const gap = rpx2px(ITEM_GAP_RPX)
  let left = 0
  for (let itemIndex = 0; itemIndex < index; itemIndex++)
    left += (nodes[itemIndex]?.width ?? 0) + gap

  indicator.width = nodes[index]?.width ?? 0
  indicator.left = left
}

async function scrollToActive() {
  if (modelValue.value === undefined || !props.options.length) return

  const activeIndex = props.options.findIndex(item => item.value === modelValue.value)
  if (activeIndex < 0) return

  await scrollHorizontalToCenter({
    scrollViewSelector: `#${id}`,
    itemSelector: `#${id} .tag-tabs-item`,
    activeIndex,
    gapRpx: ITEM_GAP_RPX,
    setScrollLeft: value => {
      scrollLeft.value = value
    }
  })
}

async function refreshActiveState() {
  await updateIndicator()
  await scrollToActive()
}

async function refreshLayout() {
  await nextTick()
  await refreshActiveState()
}

function handleSelect(item: Option) {
  modelValue.value = item.value
}

onMounted(refreshLayout)

watch(() => props.options, refreshLayout)

watch(modelValue, () => {
  void refreshActiveState()
})
</script>

<template>
  <scroll-view
    :id="id"
    class="tag-tabs"
    :scroll-x="true"
    :show-scrollbar="false"
    :scroll-left="scrollLeft"
    :scroll-with-animation="true"
  >
    <view class="tag-tabs-inner">
      <view class="tag-tabs-indicator" :style="indicatorStyle" />
      <view
        v-for="item in props.options"
        :key="item.value"
        class="tag-tabs-item"
        :class="[fontClass, modelValue === item.value ? 'color-text-950' : 'color-text-500']"
        @click="handleSelect(item)"
      >
        {{ item.label }}
      </view>
    </view>
  </scroll-view>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

.tag-tabs {
  width: 100%;

  ::-webkit-scrollbar {
    display: none;
  }

  -ms-overflow-style: none;
}

.tag-tabs-inner {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 32rpx;
  min-width: 100%;
}

.tag-tabs-indicator {
  position: absolute;
  top: 0;
  left: 0;
  height: 100%;
  border-radius: 4rpx;
  background-color: var(--v-bg-100);
  transition:
    transform 0.3s ease,
    width 0.3s ease;
  pointer-events: none;
}

.tag-tabs-item {
  position: relative;
  z-index: 1;
  flex-shrink: 0;
  padding: 4rpx 16rpx;
  white-space: nowrap;
  transition: color 0.3s ease;
}
</style>
