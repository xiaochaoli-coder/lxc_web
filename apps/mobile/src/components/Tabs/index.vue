<script setup lang="ts">
import type { Font } from '@/components/Skeleton/types'
import { scrollHorizontalToCenter } from '@/utils/mobile'

defineOptions({
  name: 'Tabs'
})

const props = withDefaults(defineProps<Props>(), {
  options: () => [],
  size: 'medium',
  fontSizeTransition: true
})

type Size = 'small' | 'medium' | 'large'

interface Props {
  options?: Array<{
    label: string
    value: string | number
  }>
  size?: Size
  /** 激活态是否切换字号；关闭后各 tab 字号一致，仅颜色区分 */
  fontSizeTransition?: boolean
}

const TAB_GAP_RPX = 48

const map = new Map<Size, {
  activeFont: Font
  inactiveFont: Font
  height: string
}>()

map.set('small', {
  activeFont: 'text-body-3b',
  inactiveFont: 'text-caption-1b',
  height: '48rpx'
})
map.set('medium', {
  activeFont: 'text-body-2b',
  inactiveFont: 'text-body-3b',
  height: '56rpx'
})
map.set('large', {
  activeFont: 'text-body-1b',
  inactiveFont: 'text-body-2b',
  height: '64rpx'
})

const font = computed(() => {
  if (!map.has(props.size)) return map.get('medium')!
  return map.get(props.size)!
})

type Option = typeof props['options'][number]

const modelValue = defineModel<Option['value']>()

const id = useId()
const scrollLeft = ref(0)

async function scrollToActive() {
  if (modelValue.value === undefined || !props.options.length) return

  const activeIndex = props.options.findIndex(item => item.value === modelValue.value)
  if (activeIndex < 0) return

  await scrollHorizontalToCenter({
    scrollViewSelector: `#${id}`,
    itemSelector: `#${id} .tab`,
    activeIndex,
    gapRpx: TAB_GAP_RPX,
    setScrollLeft: value => {
      scrollLeft.value = value
    }
  })
}

async function refreshLayout() {
  await nextTick()
  await scrollToActive()
}

function handleTab(item: Option) {
  modelValue.value = item.value
}

function getTabFontClass(isActive: boolean) {
  if (!props.fontSizeTransition) {
    return font.value.inactiveFont
  }
  return isActive ? font.value.activeFont : font.value.inactiveFont
}

onMounted(refreshLayout)

watch(() => props.options, refreshLayout)

watch(modelValue, () => {
  void scrollToActive()
})
</script>

<template>
  <scroll-view
    :id="id"
    class="tabs"
    :scroll-x="true"
    :show-scrollbar="false"
    :scroll-left="scrollLeft"
    :scroll-with-animation="true"
  >
    <view
      class="tabs-inner flex flex-items-end gap-48rpx"
      :class="props.fontSizeTransition && 'font-size-transition'"
      :style="`height: ${font.height}`"
    >
      <view
        v-for="item in props.options"
        :key="item.value"
        class="tab cursor-pointer"
        :class="modelValue === item.value ? `color-text-950 ${getTabFontClass(true)}` : `color-text-500 ${getTabFontClass(false)}`"
        @click="handleTab(item)"
      >
        {{ item.label }}
      </view>
    </view>
  </scroll-view>
</template>

<style scoped lang="less">
.tabs {
  width: 100%;
  height: 64rpx;

  ::-webkit-scrollbar {
    display: none;
  }

  -ms-overflow-style: none;
}

.tabs-inner {
  display: inline-flex;
  min-width: 100%;

  &.font-size-transition .tab {
    transition: all 0.3s;
  }
}

.tab {
  flex-shrink: 0;
  white-space: nowrap;
}
</style>
