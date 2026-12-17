import { defineStore } from 'pinia'

export interface CommunityScrollbarScrollApi {
  setScrollTop: (top: number) => void
  getScrollMetrics: () => { scrollTop: number, scrollHeight: number, clientHeight: number }
}

export const useCommunityScrollbarStore = defineStore('communityScrollbar', () => {
  // 滚动位置
  const scrollTop = ref(0)
  const scrollHeight = ref(0)
  const clientHeight = ref(0)

  // 轨道位置
  const trackTopPx = ref(0)
  const trackLeftPx = ref(0)
  const trackHeightPx = ref(0)

  // 滚动条宽度
  const scrollbarWidthPx = ref(8)

  // 是否已挂载
  const attached = ref(false)
  // 滚动API
  let scrollApi: CommunityScrollbarScrollApi | null = null

  const maxScroll = computed(() =>
    Math.max(0, scrollHeight.value - clientHeight.value)
  )

  const showThumb = computed(() =>
    attached.value && scrollHeight.value > clientHeight.value + 1
  )

  const thumbHeightPx = computed(() => {
    if (!showThumb.value || !trackHeightPx.value) return 0
    const ratio = clientHeight.value / scrollHeight.value
    const minThumb = 24
    return Math.max(minThumb, ratio * trackHeightPx.value)
  })

  const thumbOffsetPx = computed(() => {
    const travel = trackHeightPx.value - thumbHeightPx.value
    if (travel <= 0 || !maxScroll.value) return 0
    return (scrollTop.value / maxScroll.value) * travel
  })

  function applyScrollMetrics(metrics: { scrollTop: number, scrollHeight: number, clientHeight: number }) {
    const top = Number.isFinite(metrics.scrollTop) ? metrics.scrollTop : 0
    const height = Number.isFinite(metrics.scrollHeight) ? metrics.scrollHeight : 0
    const client = Number.isFinite(metrics.clientHeight) ? metrics.clientHeight : 0
    scrollTop.value = top
    scrollHeight.value = height
    clientHeight.value = client
  }

  function applyTrackLayout(payload: { top: number, left: number, height: number, width?: number }) {
    trackTopPx.value = Number.isFinite(payload.top) ? payload.top : 0
    trackLeftPx.value = Number.isFinite(payload.left) ? payload.left : 0
    trackHeightPx.value = Number.isFinite(payload.height) ? payload.height : 0
    if (payload.width != null && Number.isFinite(payload.width)) scrollbarWidthPx.value = payload.width
  }

  function attach(api: CommunityScrollbarScrollApi) {
    scrollApi = api
    attached.value = true
  }

  function detach() {
    scrollApi = null
    attached.value = false
    scrollTop.value = 0
    scrollHeight.value = 0
    clientHeight.value = 0
  }

  /** 离开社区布局或切路由时调用，避免残留状态影响其它页面 */
  function reset() {
    detach()
    trackTopPx.value = 0
    trackLeftPx.value = 0
    trackHeightPx.value = 0
  }

  function seekScrollTop(nextTop: number) {
    scrollApi?.setScrollTop(nextTop)
  }

  return {
    scrollTop,
    scrollHeight,
    clientHeight,
    trackTopPx,
    trackLeftPx,
    trackHeightPx,
    scrollbarWidthPx,
    attached,
    maxScroll,
    showThumb,
    thumbHeightPx,
    thumbOffsetPx,
    applyScrollMetrics,
    applyTrackLayout,
    attach,
    detach,
    reset,
    seekScrollTop
  }
})
