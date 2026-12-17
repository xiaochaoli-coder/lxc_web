import { describe, expect, it } from 'vitest'
import {
  buildActivityProgress,
  interpolateEqualSpacingPosition
} from './progress'

describe('buildActivityProgress', () => {
  const milestones = [
    {
      code: 'VOLUME_50000',
      thresholdUsdt: 50000,
      rewardType: 'VALUECLAW_CREDIT' as const,
      rewardAmount: 500,
      rewardDurationDays: null
    },
    {
      code: 'VOLUME_100000',
      thresholdUsdt: 100000,
      rewardType: 'SVIP_VOUCHER' as const,
      rewardAmount: null,
      rewardDurationDays: 15
    },
    {
      code: 'VOLUME_200000',
      thresholdUsdt: 200000,
      rewardType: 'VALUECLAW_CREDIT' as const,
      rewardAmount: 1000,
      rewardDurationDays: null
    },
    {
      code: 'VOLUME_1000000',
      thresholdUsdt: 1000000,
      rewardType: 'VALUECLAW_CREDIT' as const,
      rewardAmount: 1000,
      rewardDurationDays: null
    }
  ]

  it('at zero volume keeps 6 nodes and swaps in distant milestone', () => {
    const progress = buildActivityProgress({
      totalVolumeUsdt: 0,
      volumeUnitUsdt: 10000,
      milestones,
      completedMilestoneCodes: []
    })

    expect(progress!.displayNodes.map(node => node.thresholdUsdt)).toEqual([
      10000,
      20000,
      30000,
      40000,
      50000,
      100000
    ])
    expect(progress!.displayNodes.filter(node => node.isMilestone)).toHaveLength(2)
  })

  it('around 36k shows completed / upcoming / milestones', () => {
    const progress = buildActivityProgress({
      totalVolumeUsdt: 36000,
      volumeUnitUsdt: 10000,
      milestones,
      completedMilestoneCodes: []
    })

    expect(progress!.progressPercent).toBe(60)
    expect(progress!.nextRegularThreshold).toBe(40000)
    expect(progress!.displayNodes.map(node => node.thresholdUsdt)).toEqual([
      10000,
      20000,
      30000,
      40000,
      50000,
      100000
    ])
    expect(progress!.displayNodes.find(node => node.thresholdUsdt === 30000)?.completed).toBe(true)
    expect(progress!.displayNodes.find(node => node.thresholdUsdt === 40000)?.isUpcoming).toBe(true)
    expect(progress!.nearestMilestones.map(item => item.milestone.code)).toEqual([
      'VOLUME_50000',
      'VOLUME_100000'
    ])
  })

  it('limits to 6 nodes near high volume', () => {
    const progress = buildActivityProgress({
      totalVolumeUsdt: 96000,
      volumeUnitUsdt: 10000,
      milestones,
      completedMilestoneCodes: ['VOLUME_50000']
    })

    expect(progress!.displayNodes).toHaveLength(6)
    expect(progress!.displayNodes.at(-1)!.thresholdUsdt).toBe(100000)
    expect(progress!.progressPercent).toBe(60)
  })

  it('keeps next regular threshold and skips completed milestone when room is tight', () => {
    const progress = buildActivityProgress({
      totalVolumeUsdt: 616050,
      volumeUnitUsdt: 10000,
      milestones,
      completedMilestoneCodes: ['VOLUME_50000', 'VOLUME_100000', 'VOLUME_200000']
    })

    const thresholds = progress!.displayNodes.map(node => node.thresholdUsdt)
    expect(thresholds).toHaveLength(6)
    expect(thresholds).toContain(620000)
    expect(thresholds).toContain(1000000)
    expect(thresholds).not.toContain(100000)
    expect(progress!.displayNodes.find(node => node.thresholdUsdt === 620000)?.isUpcoming).toBe(true)
  })
})

describe('interpolateEqualSpacingPosition', () => {
  it('places value between equal-spaced nodes by numeric ratio', () => {
    const nodes = [
      { thresholdUsdt: 30000 },
      { thresholdUsdt: 40000 }
    ]
    // 36k is 60% between 30k and 40k; nodes at 0% and 100%
    expect(interpolateEqualSpacingPosition(36000, nodes)).toBe(60)
  })

  it('does not use lexicographic compare when volume/thresholds are strings', () => {
    // "4184109" < "50000" 在字典序下为 true，会导致进度被算成超大百分比
    const nodes = [
      { thresholdUsdt: '50000' as unknown as number },
      { thresholdUsdt: '100000' as unknown as number },
      { thresholdUsdt: 4160000 },
      { thresholdUsdt: 4170000 },
      { thresholdUsdt: 4180000 },
      { thresholdUsdt: 4190000 }
    ]
    const current = interpolateEqualSpacingPosition(
      '4184109' as unknown as number,
      nodes,
      { startPercent: 12, endPercent: 95 }
    )
    expect(current).toBeCloseTo(85.22094, 4)
    expect(current).toBeLessThan(100)
  })
})

describe('buildActivityProgress string payloads', () => {
  it('normalizes string amounts and omits completed milestones from the track', () => {
    const progress = buildActivityProgress({
      totalVolumeUsdt: '4184109' as unknown as number,
      volumeUnitUsdt: '10000' as unknown as number,
      milestones: [
        {
          code: 'VOLUME_50000',
          thresholdUsdt: '50000' as unknown as number,
          rewardType: 'VALUECLAW_CREDIT',
          rewardAmount: '500' as unknown as number,
          rewardDurationDays: null
        },
        {
          code: 'VOLUME_100000',
          thresholdUsdt: '100000' as unknown as number,
          rewardType: 'SVIP_VOUCHER',
          rewardAmount: null,
          rewardDurationDays: 15
        }
      ],
      completedMilestoneCodes: ['VOLUME_50000', 'VOLUME_100000']
    })

    expect(progress!.completedLevels).toBe(418)
    expect(progress!.nextRegularThreshold).toBe(4190000)
    expect(progress!.displayNodes.map(node => node.thresholdUsdt)).toEqual([
      4140000,
      4150000,
      4160000,
      4170000,
      4180000,
      4190000
    ])
    expect(progress!.displayNodes.every(node => typeof node.thresholdUsdt === 'number')).toBe(true)
  })
})
