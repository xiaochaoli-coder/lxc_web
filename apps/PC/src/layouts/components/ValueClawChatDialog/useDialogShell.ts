import {
  useSidebarLayout,
  VALUE_CLAW_CHAT_DEFAULT_HEIGHT,
  VALUE_CLAW_CHAT_DEFAULT_WIDTH
} from '@/components/ValueClawChat'
import {
  createDialogRootRef,
  FLOATING_DIALOG_LAYER_KEYS,
  notifyFloatingDialogClosed,
  registerFloatingOpenPosition,
  useFloatingDialogLayer,
  useFloatingDialogRootSync
} from '@/hooks/useFloatingDialogLayer'
import { useDialogLayout } from '@/layouts/components/AIChatDialog/useDialogLayout'

/**
 * ValueClaw 浮窗壳层：拖拽/缩放布局、多浮窗 z-index 叠放、可见性与开/关定位。
 *
 * 不含会话、聊天等业务逻辑；侧栏响应式动画由 {@link useSidebarLayout} 负责。
 */
export function useDialogShell() {
  const {
    dialogStyle,
    pos,
    size,
    isDragging,
    isResizing,
    bindDialogRoot,
    applyRootZIndex,
    centerInViewport,
    onHeaderMousedown,
    onResizeMousedown
  } = useDialogLayout()

  size.width = VALUE_CLAW_CHAT_DEFAULT_WIDTH
  size.height = VALUE_CLAW_CHAT_DEFAULT_HEIGHT

  const dialogWidth = computed(() => size.width)
  const sidebar = useSidebarLayout(dialogWidth)

  const floatingLayer = useFloatingDialogLayer(FLOATING_DIALOG_LAYER_KEYS.VALUE_CLAW_CHAT)
  const { activateFloatingLayer, syncRootZIndex } = useFloatingDialogRootSync(
    floatingLayer,
    applyRootZIndex
  )

  const onDialogRootRef = createDialogRootRef(bindDialogRoot, syncRootZIndex)

  const visible = ref(false)

  async function open() {
    visible.value = true
    await nextTick()
    activateFloatingLayer()
    centerInViewport()
    registerFloatingOpenPosition(FLOATING_DIALOG_LAYER_KEYS.VALUE_CLAW_CHAT, {
      x: pos.x,
      y: pos.y
    })
  }

  function close() {
    sidebar.dispose()
    visible.value = false
    notifyFloatingDialogClosed(FLOATING_DIALOG_LAYER_KEYS.VALUE_CLAW_CHAT)
  }

  function toggleVisible() {
    if (visible.value)
      close()
    else
      void open()
  }

  return {
    visible,
    isDragging,
    isResizing,
    dialogStyle,
    onDialogRootRef,
    onHeaderMousedown,
    onResizeMousedown,
    activateFloatingLayer,
    open,
    close,
    toggleVisible,
    ...sidebar
  }
}
