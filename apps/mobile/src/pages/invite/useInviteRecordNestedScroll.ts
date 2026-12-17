import type { MaybeRefOrGetter } from 'vue'
import { getCurrentInstance, nextTick, onMounted, ref, toValue } from 'vue'
import { getNodeBoundingClientRect } from '@/utils/mobile'

const DEFAULT_TOLERANCE_PX = 2

interface UseInviteRecordNestedScrollOptions {
  sectionSelector: string
  tabsSelector: string
  recordHeaderSelector?: string
  /** 导航栏 + 底部 Tabbar 等固定占用高度（px） */
  fixedOffsetPx?: MaybeRefOrGetter<number>
}

export function useInviteRecordNestedScroll(options: UseInviteRecordNestedScrollOptions) {
  const isRecordAtTop = ref(false)
  const tabsHeightPx = ref(0)
  const tabsBottomPx = ref(0)
  const recordHeaderHeightPx = ref(0)
  const outerScrollTop = ref(0)
  const instance = getCurrentInstance()

  let pinnedScrollTop: number | null = null
  let ticking = false

  async function measureLayout() {
    const [tabs, recordHeader] = await Promise.all([
      getNodeBoundingClientRect(options.tabsSelector),
      options.recordHeaderSelector
        ? getNodeBoundingClientRect(options.recordHeaderSelector)
        : Promise.resolve(null)
    ])
    tabsHeightPx.value = tabs?.height ?? 0
    tabsBottomPx.value = tabs?.bottom ?? tabsHeightPx.value
    recordHeaderHeightPx.value = recordHeader?.height ?? 0
    checkRecordReachTop()
  }

  function checkRecordReachTop(onChecked?: () => void) {
    if (!instance) return

    uni.createSelectorQuery()
      .in(instance)
      .select(options.sectionSelector)
      .boundingClientRect(rect => {
        if (!rect) return
        const threshold = tabsBottomPx.value + DEFAULT_TOLERANCE_PX
        isRecordAtTop.value = rect.top <= threshold
        onChecked?.()
      })
      .exec()
  }

  function handleOuterScroll(event: { detail: { scrollTop: number } }) {
    const scrollTop = event.detail.scrollTop

    if (ticking) return
    ticking = true

    nextTick(() => {
      checkRecordReachTop(() => {
        if (isRecordAtTop.value) {
          if (pinnedScrollTop === null) {
            pinnedScrollTop = scrollTop
          } else if (scrollTop > pinnedScrollTop + DEFAULT_TOLERANCE_PX) {
            outerScrollTop.value = pinnedScrollTop
          }
        } else {
          pinnedScrollTop = null
        }
      })
      ticking = false
    })
  }

  const recordBodyMaxHeightPx = computed(() => {
    const { windowHeight, safeAreaInsets } = uni.getWindowInfo()
    const bottomOffset = toValue(options.fixedOffsetPx) ?? 0
    return Math.max(
      windowHeight - tabsBottomPx.value - recordHeaderHeightPx.value - bottomOffset - safeAreaInsets.bottom,
      200
    )
  })

  onMounted(() => {
    nextTick(measureLayout)
    uni.onWindowResize(measureLayout)
  })

  onUnmounted(() => {
    uni.offWindowResize(measureLayout)
  })

  return {
    isRecordAtTop,
    tabsHeightPx,
    recordHeaderHeightPx,
    outerScrollTop,
    recordBodyMaxHeightPx,
    measureLayout,
    checkRecordReachTop,
    handleOuterScroll,
    resetOuterScrollPin: () => {
      pinnedScrollTop = null
      isRecordAtTop.value = false
    }
  }
}
