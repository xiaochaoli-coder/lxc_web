/**
 * 智能客服浮窗的布局与窗口交互逻辑。
 * 负责初始位置与宽高、标题栏拖拽、八向 resize 边界约束及打开时视口居中；与鉴权、聊天内容无关。
 */
import type { ComponentPublicInstance } from 'vue'
import type { FloatingDialogLayoutMetrics } from './floatingDialogBounds.ts'
import type { ResizeDir } from './types'
import {
  AI_CHAT_DEFAULT_HEIGHT,
  AI_CHAT_DEFAULT_WIDTH,
  AI_CHAT_MAX_HEIGHT,
  AI_CHAT_MAX_WIDTH,
  AI_CHAT_MIN_HEIGHT,
  AI_CHAT_MIN_WIDTH
} from './config.ts'
import {
  clampFloatingDialogPosition,
  getFloatingDialogDragBounds,
  getLayoutViewportSize
} from './floatingDialogBounds.ts'

/**
 * `size.height` 仅对应 `--body-height`；居中/级联时估算整窗高度 = body + 壳层。
 * AI 客服 / 大盘分析：双行标题 + 底侧 resize 手柄（约 6px）溢出。
 */
const DIALOG_LAYOUT_CHROME_AI_PX = 68

/** ValueClaw 标题栏含额度/TG 行，壳层高于 AI 浮窗 */
export const DIALOG_LAYOUT_CHROME_VALUE_CLAW_PX = 80

interface UseDialogLayoutOptions {
  chromeBeyondBodyPx?: number
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

function resolveDialogRootElement(el: Element | ComponentPublicInstance | null): HTMLElement | null {
  if (el instanceof HTMLElement)
    return el
  if (el && typeof el === 'object' && '$el' in el) {
    const root = el.$el
    return root instanceof HTMLElement ? root : null
  }
  return null
}

export function useDialogLayout(options?: UseDialogLayoutOptions) {
  const chromeBeyondBodyPx = options?.chromeBeyondBodyPx ?? DIALOG_LAYOUT_CHROME_AI_PX

  let dialogRootEl: HTMLElement | null = null

  function bindDialogRoot(el: Element | ComponentPublicInstance | null) {
    dialogRootEl = resolveDialogRootElement(el)
  }

  function applyRootZIndex(zIndex: number) {
    if (dialogRootEl)
      dialogRootEl.style.zIndex = String(zIndex)
  }

  function estimateLayoutHeight(bodyHeight: number) {
    return bodyHeight + chromeBeyondBodyPx
  }

  const size = reactive({ width: AI_CHAT_DEFAULT_WIDTH, height: AI_CHAT_DEFAULT_HEIGHT })

  function resolveLayoutMetrics(bodyHeight = size.height): FloatingDialogLayoutMetrics {
    const measuredHeight = dialogRootEl?.offsetHeight
    return {
      layoutWidth: size.width,
      layoutHeight: measuredHeight && measuredHeight > 0
        ? measuredHeight
        : estimateLayoutHeight(bodyHeight)
    }
  }

  function clampDialogPosition(x: number, y: number, bodyHeight = size.height) {
    return clampFloatingDialogPosition(x, y, resolveLayoutMetrics(bodyHeight), {
      viewport: getLayoutViewportSize()
    })
  }

  const pos = reactive({
    x: (window.innerWidth - AI_CHAT_DEFAULT_WIDTH) / 2,
    y: (window.innerHeight - estimateLayoutHeight(AI_CHAT_DEFAULT_HEIGHT)) / 2
  })

  const dialogStyle = computed(() => ({
    'left': `${pos.x}px`,
    'top': `${pos.y}px`,
    'width': `${size.width}px`,
    '--body-height': `${size.height}px`
  }))

  const isDragging = ref(false)
  let dragStart = { mouseX: 0, mouseY: 0, posX: 0, posY: 0 }

  function onDragMove(event: MouseEvent) {
    if (!isDragging.value) return
    const dx = event.clientX - dragStart.mouseX
    const dy = event.clientY - dragStart.mouseY
    const next = clampDialogPosition(
      dragStart.posX + dx,
      dragStart.posY + dy
    )
    pos.x = next.x
    pos.y = next.y
  }

  function onDragEnd() {
    isDragging.value = false
    window.removeEventListener('mousemove', onDragMove)
    window.removeEventListener('mouseup', onDragEnd)
  }

  function onHeaderMousedown(event: MouseEvent) {
    if ((event.target as HTMLElement).closest('.action-btn')) return
    isDragging.value = true
    dragStart = { mouseX: event.clientX, mouseY: event.clientY, posX: pos.x, posY: pos.y }
    window.addEventListener('mousemove', onDragMove)
    window.addEventListener('mouseup', onDragEnd)
  }

  const isResizing = ref(false)
  let resizeDir: ResizeDir = 's'
  let resizeStart = { mouseX: 0, mouseY: 0, posX: 0, posY: 0, width: 0, height: 0 }

  function onResizeMousedown(dir: ResizeDir, event: MouseEvent) {
    event.preventDefault()
    event.stopPropagation()
    isResizing.value = true
    resizeDir = dir
    resizeStart = {
      mouseX: event.clientX,
      mouseY: event.clientY,
      posX: pos.x,
      posY: pos.y,
      width: size.width,
      height: size.height
    }
    window.addEventListener('mousemove', onResizeMove)
    window.addEventListener('mouseup', onResizeEnd)
  }

  function onResizeMove(event: MouseEvent) {
    if (!isResizing.value) return
    const dx = event.clientX - resizeStart.mouseX
    const dy = event.clientY - resizeStart.mouseY

    if (resizeDir.includes('e')) {
      size.width = clamp(resizeStart.width + dx, AI_CHAT_MIN_WIDTH, AI_CHAT_MAX_WIDTH)
    }
    if (resizeDir.includes('w')) {
      const newWidth = clamp(resizeStart.width - dx, AI_CHAT_MIN_WIDTH, AI_CHAT_MAX_WIDTH)
      const nextX = resizeStart.posX + (resizeStart.width - newWidth)
      const clamped = clampDialogPosition(nextX, pos.y, size.height)
      pos.x = clamped.x
      pos.y = clamped.y
      size.width = newWidth
    }
    if (resizeDir.includes('s')) {
      size.height = clamp(resizeStart.height + dy, AI_CHAT_MIN_HEIGHT, AI_CHAT_MAX_HEIGHT)
    }
    if (resizeDir.includes('n')) {
      const newHeight = clamp(resizeStart.height - dy, AI_CHAT_MIN_HEIGHT, AI_CHAT_MAX_HEIGHT)
      const nextY = resizeStart.posY + (resizeStart.height - newHeight)
      const clamped = clampDialogPosition(pos.x, nextY, newHeight)
      pos.x = clamped.x
      pos.y = clamped.y
      size.height = newHeight
    }
    const posClamped = clampDialogPosition(pos.x, pos.y)
    pos.x = posClamped.x
    pos.y = posClamped.y
  }

  function onResizeEnd() {
    isResizing.value = false
    window.removeEventListener('mousemove', onResizeMove)
    window.removeEventListener('mouseup', onResizeEnd)
  }

  function centerInViewport() {
    const viewport = getLayoutViewportSize()
    const metrics = resolveLayoutMetrics()
    pos.x = (viewport.width - metrics.layoutWidth) / 2
    pos.y = (viewport.height - metrics.layoutHeight) / 2
    const clamped = clampFloatingDialogPosition(pos.x, pos.y, metrics, { viewport })
    pos.x = clamped.x
    pos.y = clamped.y
  }

  return {
    pos,
    size,
    dialogStyle,
    isDragging,
    isResizing,
    bindDialogRoot,
    applyRootZIndex,
    getFloatingDialogDragBounds: () => getFloatingDialogDragBounds(resolveLayoutMetrics(), {
      viewport: getLayoutViewportSize()
    }),
    onHeaderMousedown,
    onResizeMousedown,
    centerInViewport
  }
}
