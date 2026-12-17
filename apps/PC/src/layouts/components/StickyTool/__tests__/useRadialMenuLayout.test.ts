// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import {
  getFloatingToolAngles,
  getFloatingToolMenuZone,
  getFloatingToolVisibleCount,
  resolveFloatingToolLayoutMode
} from '../useRadialMenuLayout'

describe('stickyTool radial menu layout', () => {
  const viewport = { width: 1440, height: 900 }

  it('keeps every action visible when the launcher is away from viewport edges', () => {
    const mode = resolveFloatingToolLayoutMode(720, 450, viewport.width, viewport.height)

    expect(getFloatingToolMenuZone(mode)).toBe('center')
    expect(getFloatingToolVisibleCount(mode, 8)).toBe(8)
  })

  it('shows four actions before More when the launcher is on an edge', () => {
    const mode = resolveFloatingToolLayoutMode(1432, 450, viewport.width, viewport.height)

    expect(getFloatingToolMenuZone(mode)).toBe('edge')
    expect(getFloatingToolVisibleCount(mode, 8)).toBe(4)
  })

  it('shows two actions before More when the launcher is in a corner', () => {
    const mode = resolveFloatingToolLayoutMode(1432, 892, viewport.width, viewport.height)

    expect(getFloatingToolMenuZone(mode)).toBe('corner')
    expect(getFloatingToolVisibleCount(mode, 8)).toBe(2)
  })

  it('gives the outer edge actions more angular separation', () => {
    const angles = getFloatingToolAngles('half-right', 5)

    expect(angles).toEqual([266, 214, 180, 146, 94])
    expect(angles[0] - angles[1]).toBeGreaterThan(angles[1] - angles[2])
    expect(angles[3] - angles[4]).toBeGreaterThan(angles[2] - angles[3])
  })

  it('spreads the second and fourth actions toward opposite sides on horizontal edges', () => {
    expect(getFloatingToolAngles('half-top', 5)).toEqual([176, 144, 90, 36, 4])
    expect(getFloatingToolAngles('half-bottom', 5)).toEqual([356, 324, 270, 216, 184])
  })

  it('reuses the edge angle rhythm in each corner', () => {
    expect(getFloatingToolAngles('quarter-bottom-right', 3)).toEqual([266, 214, 180])
    expect(getFloatingToolAngles('quarter-top-right', 3)).toEqual([180, 146, 94])
  })
})
