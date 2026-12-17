import type { FloatingToolItem } from './config'
import { useElementBounding, useWindowSize } from '@vueuse/core'
import { floatingToolLayoutConfig } from './config'

interface RadialMenuPosition {
  id: FloatingToolItem['id']
  x: number
  y: number
  delayMs: number
}

const radialLayoutModes = [
  'dashboard',
  'half-left',
  'half-right',
  'half-top',
  'half-bottom',
  'quarter-top-left',
  'quarter-top-right',
  'quarter-bottom-left',
  'quarter-bottom-right'
] as const

export type RadialLayoutMode = typeof radialLayoutModes[number]
export type FloatingToolMenuZone = 'center' | 'edge' | 'corner'

function degToRad(value: number) {
  return (value * Math.PI) / 180
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

function fitRadius(centerX: number, centerY: number, angleDeg: number, viewportWidth: number, viewportHeight: number) {
  const angle = degToRad(angleDeg)
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  const horizontalPadding = floatingToolLayoutConfig.viewportPadding + floatingToolLayoutConfig.itemSize / 2
  const verticalPadding = floatingToolLayoutConfig.viewportPadding + floatingToolLayoutConfig.labelHeight / 2
  const limits: number[] = []

  if (cos > 0) limits.push((viewportWidth - horizontalPadding - centerX) / cos)
  if (cos < 0) limits.push((horizontalPadding - centerX) / cos)
  if (sin > 0) limits.push((viewportHeight - verticalPadding - centerY) / sin)
  if (sin < 0) limits.push((verticalPadding - centerY) / sin)

  return Math.max(floatingToolLayoutConfig.minRadius, Math.min(floatingToolLayoutConfig.radius, ...limits.filter(Number.isFinite)))
}

function isInsideViewport(x: number, y: number, viewportWidth: number, viewportHeight: number) {
  const padding = floatingToolLayoutConfig.viewportPadding
  return x >= padding
    && y >= padding
    && x + floatingToolLayoutConfig.itemSize <= viewportWidth - padding
    && y + floatingToolLayoutConfig.labelHeight <= viewportHeight - padding
}

const edgeFiveActionAngles: Partial<Record<RadialLayoutMode, number[]>> = {
  'half-left': [274, 326, 0, 34, 86],
  'half-right': [266, 214, 180, 146, 94],
  'half-top': [176, 144, 90, 36, 4],
  'half-bottom': [356, 324, 270, 216, 184]
}

const cornerThreeActionAngles: Partial<Record<RadialLayoutMode, number[]>> = {
  'quarter-top-left': [0, 34, 86],
  'quarter-top-right': [180, 146, 94],
  'quarter-bottom-left': [274, 326, 0],
  'quarter-bottom-right': [266, 214, 180]
}

export function getFloatingToolAngles(mode: RadialLayoutMode, count: number) {
  const edgeAngles = edgeFiveActionAngles[mode]
  if (count === 5 && edgeAngles)
    return edgeAngles

  const cornerAngles = cornerThreeActionAngles[mode]
  if (count === 3 && cornerAngles)
    return cornerAngles

  const layout: Record<RadialLayoutMode, { base: number, arc: number, reverse?: boolean }> = {
    'dashboard': { base: 270, arc: floatingToolLayoutConfig.dashboardArcDeg },
    'half-left': { base: 0, arc: floatingToolLayoutConfig.halfArcDeg },
    'half-right': { base: 180, arc: floatingToolLayoutConfig.halfArcDeg, reverse: true },
    'half-top': { base: 90, arc: floatingToolLayoutConfig.halfArcDeg },
    'half-bottom': { base: 270, arc: floatingToolLayoutConfig.halfArcDeg },
    'quarter-top-left': { base: 36, arc: floatingToolLayoutConfig.quarterArcDeg },
    'quarter-top-right': { base: 144, arc: floatingToolLayoutConfig.quarterArcDeg },
    'quarter-bottom-left': { base: 324, arc: floatingToolLayoutConfig.quarterArcDeg },
    'quarter-bottom-right': { base: 216, arc: floatingToolLayoutConfig.quarterArcDeg, reverse: true }
  }
  const { base, arc, reverse } = layout[mode]
  const start = base - arc / 2
  const step = count === 1 ? 0 : arc / (count - 1)
  return Array.from({ length: count }, (_, index) => start + step * (reverse ? count - index - 1 : index))
}

export function resolveFloatingToolLayoutMode(
  centerX: number,
  centerY: number,
  viewportWidth: number,
  viewportHeight: number
): RadialLayoutMode {
  const threshold = floatingToolLayoutConfig.radius
    + floatingToolLayoutConfig.itemSize
    + floatingToolLayoutConfig.viewportPadding
    + floatingToolLayoutConfig.edgeActivationPadding
  const nearLeft = centerX < threshold
  const nearRight = viewportWidth - centerX < threshold
  const nearTop = centerY < threshold
  const nearBottom = viewportHeight - centerY < threshold

  if (nearLeft && nearTop)
    return 'quarter-top-left'
  if (nearRight && nearTop)
    return 'quarter-top-right'
  if (nearLeft && nearBottom)
    return 'quarter-bottom-left'
  if (nearRight && nearBottom)
    return 'quarter-bottom-right'
  if (nearLeft)
    return 'half-left'
  if (nearRight)
    return 'half-right'
  if (nearTop)
    return 'half-top'
  if (nearBottom)
    return 'half-bottom'
  return 'dashboard'
}

export function getFloatingToolMenuZone(mode: RadialLayoutMode): FloatingToolMenuZone {
  if (mode.startsWith('quarter-'))
    return 'corner'
  if (mode.startsWith('half-'))
    return 'edge'
  return 'center'
}

export function getFloatingToolVisibleCount(mode: RadialLayoutMode, itemCount: number) {
  const zone = getFloatingToolMenuZone(mode)
  if (zone === 'corner')
    return Math.min(itemCount, floatingToolLayoutConfig.quarterVisibleCount)
  if (zone === 'edge')
    return Math.min(itemCount, floatingToolLayoutConfig.halfVisibleCount)
  return itemCount
}

export function useRadialMenuLayout(
  launcherRef: Readonly<Ref<HTMLElement | null>>,
  items: Readonly<Ref<FloatingToolItem[]>>
) {
  const launcher = useElementBounding(launcherRef)
  const { width: viewportWidth, height: viewportHeight } = useWindowSize({ includeScrollbar: false })

  const center = computed(() => ({
    x: launcher.left.value + launcher.width.value / 2,
    y: launcher.top.value + launcher.height.value / 2
  }))

  const layout = computed(() => {
    const list = items.value
    if (!list.length)
      return { positions: [] as RadialMenuPosition[], isCompressed: false, mode: 'dashboard' as RadialLayoutMode }

    const c = center.value
    const preferredMode = resolveFloatingToolLayoutMode(c.x, c.y, viewportWidth.value, viewportHeight.value)
    function buildPositions(mode: RadialLayoutMode, shrinkToFit: boolean) {
      let hasCollision = false
      const angles = getFloatingToolAngles(mode, list.length)
      const positions = list.map((item, index) => {
        const angleDeg = angles[index]
        const radius = shrinkToFit
          ? fitRadius(c.x, c.y, angleDeg, viewportWidth.value, viewportHeight.value)
          : floatingToolLayoutConfig.radius
        const angle = degToRad(angleDeg)
        const itemX = c.x + Math.cos(angle) * radius
        const itemY = c.y + Math.sin(angle) * radius
        const rawX = itemX - floatingToolLayoutConfig.itemSize / 2
        const rawY = itemY - floatingToolLayoutConfig.labelHeight / 2
        const inside = isInsideViewport(rawX, rawY, viewportWidth.value, viewportHeight.value)
        const x = clamp(rawX, floatingToolLayoutConfig.viewportPadding, viewportWidth.value - floatingToolLayoutConfig.itemSize - floatingToolLayoutConfig.viewportPadding)
        const y = clamp(rawY, floatingToolLayoutConfig.viewportPadding, viewportHeight.value - floatingToolLayoutConfig.labelHeight - floatingToolLayoutConfig.viewportPadding)

        if (!inside || radius < floatingToolLayoutConfig.radius - 4)
          hasCollision = true

        return {
          id: item.id,
          x,
          y,
          delayMs: index * 18
        }
      })

      return { positions, hasCollision }
    }

    function buildDashboardPositions() {
      const offsets = [
        [-52, -72],
        [52, -72],
        [-80, -28],
        [80, -28],
        [-80, 16],
        [80, 16],
        [-52, 60],
        [52, 60]
      ]
      const half = floatingToolLayoutConfig.itemSize / 2

      return list.map((item, index) => {
        const offset = offsets[index] || offsets[offsets.length - 1]
        return {
          id: item.id,
          x: clamp(c.x + offset[0] - half, floatingToolLayoutConfig.viewportPadding, viewportWidth.value - floatingToolLayoutConfig.itemSize - floatingToolLayoutConfig.viewportPadding),
          y: clamp(c.y + offset[1] - floatingToolLayoutConfig.labelHeight / 2, floatingToolLayoutConfig.viewportPadding, viewportHeight.value - floatingToolLayoutConfig.labelHeight - floatingToolLayoutConfig.viewportPadding),
          delayMs: index * 18
        }
      })
    }

    if (preferredMode !== 'dashboard') {
      const edgeLayout = buildPositions(preferredMode, true)
      return { positions: edgeLayout.positions, isCompressed: edgeLayout.hasCollision, mode: preferredMode }
    }

    return { positions: buildDashboardPositions(), isCompressed: false, mode: 'dashboard' as RadialLayoutMode }
  })

  return {
    positions: computed(() => layout.value.positions),
    isCompressed: computed(() => layout.value.isCompressed),
    mode: computed(() => layout.value.mode),
    center
  }
}
