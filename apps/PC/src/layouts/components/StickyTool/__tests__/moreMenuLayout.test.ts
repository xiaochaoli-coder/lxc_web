import { describe, expect, it } from 'vitest'
import { getColumnOrderedItems, getHiddenFloatingToolItems, getMoreMenuPlacement } from '../moreMenuLayout'

const viewport = { width: 1440, height: 900 }
const panelSize = { width: 248, height: 92 }

describe('more menu layout', () => {
  it('returns only the floating tools hidden from the radial menu', () => {
    const items = ['valueClaw', 'marketAnalysis', 'points', 'rebate', 'ai', 'guide', 'app', 'social']

    expect(getHiddenFloatingToolItems(items, 8)).toEqual([])
    expect(getHiddenFloatingToolItems(items, 4)).toEqual(['ai', 'guide', 'app', 'social'])
    expect(getHiddenFloatingToolItems(items, 2)).toEqual(['points', 'rebate', 'ai', 'guide', 'app', 'social'])
  })

  it('orders entries by column to match the design', () => {
    expect(getColumnOrderedItems(['valueClaw', 'marketAnalysis', 'points', 'rebate'])).toEqual([
      'valueClaw',
      'points',
      'marketAnalysis',
      'rebate'
    ])
  })

  it('uses the first non-overlapping candidate beside the More action', () => {
    const placement = getMoreMenuPlacement({
      anchor: { x: 600, y: 400, width: 96, height: 30 },
      protectedRects: [{ x: 420, y: 400, width: 96, height: 30 }],
      panelSize,
      viewport,
      viewportPadding: 20,
      gap: 8
    })

    expect(placement).toEqual({ x: 704, y: 369 })
  })

  it('avoids protected actions by selecting another candidate', () => {
    const placement = getMoreMenuPlacement({
      anchor: { x: 600, y: 400, width: 96, height: 30 },
      protectedRects: [{ x: 704, y: 369, width: 248, height: 92 }],
      panelSize,
      viewport,
      viewportPadding: 20,
      gap: 8
    })

    expect(placement).toEqual({ x: 344, y: 369 })
  })

  it('clamps a corner placement inside the viewport', () => {
    const placement = getMoreMenuPlacement({
      anchor: { x: 1324, y: 20, width: 96, height: 30 },
      protectedRects: [],
      panelSize,
      viewport,
      viewportPadding: 20,
      gap: 8
    })

    expect(placement).toEqual({ x: 1172, y: 20 })
  })

  it('uses the smallest overlap when every candidate is occupied', () => {
    const placement = getMoreMenuPlacement({
      anchor: { x: 600, y: 400, width: 96, height: 30 },
      protectedRects: [
        { x: 704, y: 369, width: 248, height: 92 },
        { x: 344, y: 369, width: 248, height: 92 },
        { x: 524, y: 300, width: 248, height: 92 },
        { x: 524, y: 438, width: 248, height: 92 }
      ],
      panelSize,
      viewport,
      viewportPadding: 20,
      gap: 8
    })

    expect(placement).toEqual({ x: 704, y: 369 })
  })
})
