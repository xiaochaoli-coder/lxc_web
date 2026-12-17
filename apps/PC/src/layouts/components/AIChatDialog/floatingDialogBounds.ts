/**
 * 浮动对话/分析弹窗拖拽边界（与 {@link useDialogLayout} 共用）。
 *
 * 坐标系：`position: fixed` 的 `left` / `top` 为弹窗左上角，相对布局视口（`window.innerWidth` / `innerHeight`）。
 *
 * 水平：允许左右移出视口，视口内至少保留 `stripPx` 可抓取条带。
 * 垂直：顶边 `top >= 0`；下方与左右对称——`maxY = viewportHeight - stripPx`，底边可继续探出视口。
 */

/** 拖出视口时仍保留在屏幕内可抓取的最小条带（px，4 的倍数） */
export const FLOATING_DIALOG_DRAG_STRIP_PX = 128

export interface FloatingDialogLayoutMetrics {
  layoutWidth: number
  layoutHeight: number
}

export interface FloatingDialogViewport {
  width: number
  height: number
}

export interface FloatingDialogDragBounds {
  minX: number
  maxX: number
  minY: number
  maxY: number
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

/** 布局视口（与 `position: fixed` 一致，不用 visualViewport 避免 DevTools 场景下边界偏紧） */
export function getLayoutViewportSize(): FloatingDialogViewport {
  return {
    width: window.innerWidth,
    height: window.innerHeight
  }
}

/**
 * 计算 `left` / `top` 合法区间。
 * 纵向 `maxY` 仅依赖 strip，**不**使用 `layoutHeight`，避免「贴底即停」。
 */
export function getFloatingDialogDragBounds(
  metrics: FloatingDialogLayoutMetrics,
  options?: {
    stripPx?: number
    viewport?: FloatingDialogViewport
  }
): FloatingDialogDragBounds {
  const stripPx = options?.stripPx ?? FLOATING_DIALOG_DRAG_STRIP_PX
  const viewport = options?.viewport ?? getLayoutViewportSize()

  return {
    minX: stripPx - metrics.layoutWidth,
    maxX: viewport.width - stripPx,
    minY: 0,
    maxY: viewport.height - stripPx
  }
}

export function clampFloatingDialogPosition(
  x: number,
  y: number,
  metrics: FloatingDialogLayoutMetrics,
  options?: {
    stripPx?: number
    viewport?: FloatingDialogViewport
  }
): { x: number, y: number } {
  const bounds = getFloatingDialogDragBounds(metrics, options)
  return {
    x: clamp(x, Math.min(bounds.minX, bounds.maxX), Math.max(bounds.minX, bounds.maxX)),
    y: clamp(y, bounds.minY, Math.max(bounds.minY, bounds.maxY))
  }
}
