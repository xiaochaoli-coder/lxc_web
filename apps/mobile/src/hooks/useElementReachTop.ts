import type { MaybeRefOrGetter } from 'vue'
import type { RefreshScrollDetail } from '@/components/Refresh/useRefreshPaging'
import { getCurrentInstance, nextTick, onMounted, ref, toValue, watch } from 'vue'
import { getRefreshPaging, onRefreshPagingScroll } from '@/components/Refresh/useRefreshPaging'

const DEFAULT_TOLERANCE_PX = 2
const isIos = uni.getSystemInfoSync().platform === 'ios'

interface UseElementReachTopOptions {
  selector: string
  topOffsetPx: MaybeRefOrGetter<number>
  tolerancePx?: number
  /** iOS 到达顶部后锁定外层 scrollTop，避免惯性多滚盖住吸顶区域 */
  lockOuterScroll?: boolean
  /**
   * 为 false 时忽略滚动回调（用于页面 hide 期间：键盘改窗高会产生错误 scroll，避免误钉死外层滚动）
   * @default true
   */
  enabled?: MaybeRefOrGetter<boolean>
}

/**
 * 监听 Refresh 外层 z-paging 的竖向滚动，判断 selector 对应节点是否到达顶部阈值。
 * 首页等使用 Refresh(refresher-only) 的页面，滚动发生在 z-paging 内部 scroll-view，而非 onPageScroll。
 */
export function useElementReachTop(options: UseElementReachTopOptions) {
  const isReachTop = ref(false)
  const instance = getCurrentInstance()
  let ticking = false
  let lastScrollTop = 0
  let pinnedScrollTop: number | null = null

  function isEnabled() {
    return options.enabled === undefined ? true : toValue(options.enabled)
  }

  function resetOuterScrollPin() {
    pinnedScrollTop = null
  }

  function checkReachTop(onChecked?: () => void) {
    if (!instance) return

    uni.createSelectorQuery()
      .in(instance)
      .selectAll(options.selector)
      .boundingClientRect(nodes => {
        const list = (Array.isArray(nodes) ? nodes : nodes ? [nodes] : [])
          .filter((node): node is UniNamespace.NodeInfo => !!node && (node.height ?? 0) > 0)

        if (!list.length) return

        const minTop = Math.min(...list.map(node => node.top ?? Infinity))
        const threshold = toValue(options.topOffsetPx) + (options.tolerancePx ?? DEFAULT_TOLERANCE_PX)
        isReachTop.value = minTop <= threshold
        onChecked?.()
      })
      .exec()
  }

  function lockOuterScrollIfNeeded() {
    if (!options.lockOuterScroll || !isIos || !isEnabled()) return

    if (isReachTop.value) {
      if (pinnedScrollTop === null) {
        pinnedScrollTop = lastScrollTop
        return
      }
      const tolerance = options.tolerancePx ?? DEFAULT_TOLERANCE_PX
      if (lastScrollTop > pinnedScrollTop + tolerance) {
        getRefreshPaging()?.scrollToY(pinnedScrollTop, 0, false)
      }
      return
    }

    pinnedScrollTop = null
  }

  function handleScroll(detail?: RefreshScrollDetail) {
    if (!isEnabled()) return
    if (detail) {
      lastScrollTop = detail.scrollTop
    }
    if (ticking) return
    ticking = true
    nextTick(() => {
      checkReachTop(lockOuterScrollIfNeeded)
      ticking = false
    })
  }

  onRefreshPagingScroll(handleScroll)

  onMounted(() => {
    nextTick(checkReachTop)
  })

  watch(
    () => toValue(options.topOffsetPx),
    () => nextTick(checkReachTop)
  )

  return {
    isReachTop,
    checkReachTop,
    resetOuterScrollPin,
    getLastScrollTop: () => lastScrollTop,
    setLastScrollTop: (value: number) => {
      lastScrollTop = value
    }
  }
}
