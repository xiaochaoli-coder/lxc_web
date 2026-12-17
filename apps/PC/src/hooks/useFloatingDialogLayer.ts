import type { ComponentPublicInstance } from 'vue'
import { computed, reactive } from 'vue'
import { FLOATING_DIALOG_DRAG_STRIP_PX } from '@/layouts/components/AIChatDialog/floatingDialogBounds'

/**
 * 相对当前最前叠放浮窗的位移：向左、向下（级联新窗口）。
 * 垂直步长需 ≥ 浮窗壳层 `.dialog-header` 高度（双行标题 + padding，见 `chatDialogShell.shared.less`），
 * 否则新窗会压在上一窗标题栏上；水平步长与垂直同级，便于左下角级联时仍能看到后方完整标题区。
 */
const CASCADE_OFFSET_X = 68
const CASCADE_OFFSET_Y = 68

/** 打开/级联时垂直留白，与拖拽条带一致 */
const VIEWPORT_BOTTOM_RESERVE = FLOATING_DIALOG_DRAG_STRIP_PX

/**
 * 与右侧 StickyTool 视觉占位协调（WIDTH 56 + marginLeft 32），略留缝，使弹窗贴近右侧栏、偏主内容区一侧。
 */
const STICKY_TOOL_VISUAL_RESERVE = 56 + 32 + 48

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

/** 首个浮窗打开时的默认左上角：垂直视口居中（扣底部留白），水平贴近右侧工具条左侧 */
export function getFloatingDialogDefaultAnchor(width: number, height: number) {
  const y = (window.innerHeight - height - VIEWPORT_BOTTOM_RESERVE) / 2
  const rawX = window.innerWidth - width - STICKY_TOOL_VISUAL_RESERVE
  const x = clamp(rawX, 16, window.innerWidth - width)
  return { x, y }
}

const openFloatingPositions = new Map<string, { x: number, y: number }>()

const BASE_Z = 8000

let topSeq = BASE_Z

const zByLayer = reactive<Record<string, number>>({})

/**
 * 取「上一次打开且仍在线」的浮窗位置（`Map` 插入顺序最后一项）。
 * 级联锚点用「打开顺序」而非 z-index，否则用户点某窗置顶后再开新窗时，新窗会相对最前窗偏移，步长与先后两扇之间不等。
 */
function getLastOpenedPosition(): { x: number, y: number } {
  const keys = [...openFloatingPositions.keys()]
  const lastKey = keys[keys.length - 1]
  if (!lastKey) return { x: 0, y: 0 }
  return openFloatingPositions.get(lastKey) ?? { x: 0, y: 0 }
}

/**
 * 打开浮窗时计算初始左上角：若已有其它叠放窗，则相对「上一扇打开且未关闭的」浮窗做固定左下偏移（`CASCADE_OFFSET_X` / `CASCADE_OFFSET_Y`）；否则用 getFloatingDialogDefaultAnchor（贴近右侧栏、垂直居中）。
 * 建议在将 `visible` 设为 `true` 后 `await nextTick()` 再调用，以便新窗 `activate` 后 z-index 正确。
 * 传入的 layerKey 须与 {@link useFloatingDialogLayer} 一致。
 */
export function resolveFloatingOpenPosition(
  layerKey: string,
  args: {
    width: number
    height: number
    getCenter: () => { x: number, y: number }
  }
): { x: number, y: number } {
  let next: { x: number, y: number }
  if (!openFloatingPositions.size) {
    next = args.getCenter()
  } else {
    const anchor = getLastOpenedPosition()
    next = {
      x: clamp(
        anchor.x - CASCADE_OFFSET_X,
        0,
        window.innerWidth - args.width
      ),
      y: clamp(
        anchor.y + CASCADE_OFFSET_Y,
        0,
        window.innerHeight - VIEWPORT_BOTTOM_RESERVE
      )
    }
  }
  openFloatingPositions.set(layerKey, next)
  return next
}

/** 关闭浮窗时移除占位，避免级联锚点指向已关窗口 */
export function notifyFloatingDialogClosed(layerKey: string) {
  openFloatingPositions.delete(layerKey)
}

/** 记录浮窗当前左上角，供其它浮窗级联定位 */
export function registerFloatingOpenPosition(layerKey: string, position: { x: number, y: number }) {
  openFloatingPositions.set(layerKey, position)
}

/**
 * 全局递增序号，保证任意时刻「最后激活」的浮窗 z-index 最大（类 Windows 点击置顶）。
 * 根节点 z-index 应通过 {@link useFloatingDialogRootSync} 写到 DOM，勿并入 `:style` computed。
 */
export const FLOATING_DIALOG_LAYER_KEYS = {
  /** 智能客服（AIChatDialog） */
  AI_CUSTOMER_CHAT: 'floating:ai-customer-chat',
  /** 大盘分析（MarketAnalysisDialog） */
  MARKET_ANALYSIS: 'floating:market-analysis',
  /** ValueClaw 对话（ValueClawChatDialog） */
  VALUE_CLAW_CHAT: 'floating:value-claw-chat'
} as const

export type FloatingDialogLayerKey = (typeof FLOATING_DIALOG_LAYER_KEYS)[keyof typeof FLOATING_DIALOG_LAYER_KEYS]

function bumpLayer(layerKey: string) {
  topSeq += 1
  zByLayer[layerKey] = topSeq
}

function isLayerAlreadyTop(layerKey: string) {
  return zByLayer[layerKey] === topSeq
}

/**
 * @param layerKey 唯一键，与 {@link FLOATING_DIALOG_LAYER_KEYS} 中常量对应；新弹窗在常量中增项即可接入同一体系
 */
export function useFloatingDialogLayer(layerKey: FloatingDialogLayerKey | string) {
  const zIndex = computed(() => zByLayer[layerKey] ?? BASE_Z)

  /** @returns 是否发生了置顶（已是顶层时为 false） */
  function activate(): boolean {
    if (isLayerAlreadyTop(layerKey))
      return false
    bumpLayer(layerKey)
    return true
  }

  return {
    zIndex,
    activate
  }
}

type ApplyRootZIndex = (zIndex: number) => void

/**
 * 浮窗根节点 z-index 与叠放层联动：置顶时直接写 DOM，避免并入 `dialogStyle` 触发整段 style 重写。
 */
export function useFloatingDialogRootSync(
  layer: ReturnType<typeof useFloatingDialogLayer>,
  applyRootZIndex: ApplyRootZIndex
) {
  function activateFloatingLayer() {
    if (!layer.activate())
      return
    applyRootZIndex(layer.zIndex.value)
  }

  function syncRootZIndex() {
    applyRootZIndex(layer.zIndex.value)
  }

  return {
    activateFloatingLayer,
    syncRootZIndex
  }
}

export function createDialogRootRef(
  bindDialogRoot: (el: Element | ComponentPublicInstance | null) => void,
  syncRootZIndex: () => void
) {
  return (el: Element | ComponentPublicInstance | null) => {
    bindDialogRoot(el)
    syncRootZIndex()
  }
}
