import {
  VALUE_CLAW_CHAT_N2W_HANDOFF_MS,
  VALUE_CLAW_CHAT_SIDEBAR_BREAKPOINT_WIDTH
} from '../config'

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * 浮窗内侧栏的响应式布局与过渡动画。
 *
 * 以弹窗当前宽度为断点（`VALUE_CLAW_CHAT_SIDEBAR_BREAKPOINT_WIDTH`，默认 560px）：
 * - 宽屏：左侧 rail 内联常驻展开
 * - 窄屏：侧栏不占宽，通过 header 按钮以抽屉 + 遮罩展开/收起
 * - 窄→宽：若抽屉正展开，先播放 handoff 再切到内联布局
 *
 * @param dialogWidth 弹窗宽度（随用户缩放变化），用于实时判断宽/窄屏布局
 */
export function useSidebarLayout(dialogWidth: Ref<number>) {
  const sidebarExpanded = ref(false)
  const n2wHandoffKeepNarrow = ref(false)
  let n2wHandoffTimer: ReturnType<typeof setTimeout> | undefined

  const isWideSidebarLayout = computed(
    () => dialogWidth.value >= VALUE_CLAW_CHAT_SIDEBAR_BREAKPOINT_WIDTH
  )

  const wideSidebarRailOpen = computed(() => isWideSidebarLayout.value)

  const showNarrowOverlayShell = computed(
    () => !isWideSidebarLayout.value || n2wHandoffKeepNarrow.value
  )

  const showHeaderToggle = computed(
    () => !isWideSidebarLayout.value || n2wHandoffKeepNarrow.value
  )

  const headerExpanded = computed(() =>
    isWideSidebarLayout.value ? true : sidebarExpanded.value
  )

  function collapseSidebar() {
    if (isWideSidebarLayout.value && !n2wHandoffKeepNarrow.value)
      return
    if (n2wHandoffKeepNarrow.value)
      return
    sidebarExpanded.value = false
  }

  function toggleSidebar() {
    if (isWideSidebarLayout.value && !n2wHandoffKeepNarrow.value)
      return
    sidebarExpanded.value = !sidebarExpanded.value
  }

  function clearHandoffTimer() {
    if (n2wHandoffTimer !== undefined) {
      clearTimeout(n2wHandoffTimer)
      n2wHandoffTimer = undefined
    }
  }

  watch(isWideSidebarLayout, (wide, wasWide) => {
    clearHandoffTimer()

    if (wide && wasWide !== true) {
      if (sidebarExpanded.value) {
        n2wHandoffKeepNarrow.value = true
        const ms = prefersReducedMotion() ? 0 : VALUE_CLAW_CHAT_N2W_HANDOFF_MS
        n2wHandoffTimer = setTimeout(() => {
          n2wHandoffTimer = undefined
          n2wHandoffKeepNarrow.value = false
          sidebarExpanded.value = false
        }, ms)
      } else {
        n2wHandoffKeepNarrow.value = false
        sidebarExpanded.value = false
      }
      return
    }

    if (!wide && wasWide === true) {
      n2wHandoffKeepNarrow.value = false
      sidebarExpanded.value = false
    }
  }, { immediate: true })

  /** 关闭浮窗时清理定时器并重置侧栏状态 */
  function dispose() {
    clearHandoffTimer()
    n2wHandoffKeepNarrow.value = false
    collapseSidebar()
  }

  return {
    sidebarExpanded,
    n2wHandoffKeepNarrow,
    wideSidebarRailOpen,
    showNarrowOverlayShell,
    showHeaderToggle,
    headerExpanded,
    collapseSidebar,
    toggleSidebar,
    dispose
  }
}
