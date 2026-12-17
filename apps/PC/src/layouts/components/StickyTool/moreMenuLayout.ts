export interface FloatingToolRect {
  x: number
  y: number
  width: number
  height: number
}

interface MoreMenuPlacementOptions {
  anchor: FloatingToolRect
  protectedRects: FloatingToolRect[]
  panelSize: Pick<FloatingToolRect, 'width' | 'height'>
  viewport: Pick<FloatingToolRect, 'width' | 'height'>
  viewportPadding: number
  gap: number
}

export function getHiddenFloatingToolItems<T>(items: T[], visibleCount: number) {
  return items.slice(visibleCount)
}

export function getColumnOrderedItems<T>(items: T[]) {
  return [
    ...items.filter((_, index) => index % 2 === 0),
    ...items.filter((_, index) => index % 2 === 1)
  ]
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

function overlapArea(first: FloatingToolRect, second: FloatingToolRect) {
  const overlapWidth = Math.max(0, Math.min(first.x + first.width, second.x + second.width) - Math.max(first.x, second.x))
  const overlapHeight = Math.max(0, Math.min(first.y + first.height, second.y + second.height) - Math.max(first.y, second.y))

  return overlapWidth * overlapHeight
}

export function getMoreMenuPlacement({
  anchor,
  protectedRects,
  panelSize,
  viewport,
  viewportPadding,
  gap
}: MoreMenuPlacementOptions): Pick<FloatingToolRect, 'x' | 'y'> {
  const centeredX = anchor.x + (anchor.width - panelSize.width) / 2
  const centeredY = anchor.y + (anchor.height - panelSize.height) / 2
  const candidates = [
    { x: anchor.x + anchor.width + gap, y: centeredY },
    { x: anchor.x - panelSize.width - gap, y: centeredY },
    { x: centeredX, y: anchor.y - panelSize.height - gap },
    { x: centeredX, y: anchor.y + anchor.height + gap }
  ].map(candidate => ({
    x: clamp(candidate.x, viewportPadding, viewport.width - panelSize.width - viewportPadding),
    y: clamp(candidate.y, viewportPadding, viewport.height - panelSize.height - viewportPadding)
  }))

  const placements = candidates.map(candidate => {
    const panel = { ...candidate, ...panelSize }
    return {
      ...candidate,
      overlap: protectedRects.reduce((total, rect) => total + overlapArea(panel, rect), 0)
    }
  })

  const placement = placements.find(item => item.overlap === 0) || placements.reduce((best, item) => {
    return item.overlap < best.overlap ? item : best
  })

  return {
    x: placement.x,
    y: placement.y
  }
}
