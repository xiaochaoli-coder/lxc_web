import type { ActivityMilestone } from '@valulu/api/activityCenter'
import $b from '@valulu/bignumber'
import { MAX_PROGRESS_UNIT_NODES, NEAREST_MILESTONE_COUNT } from '../constants'

export interface ProgressMilestoneMarker {
  milestone: ActivityMilestone
  completed: boolean
}

/** 进度条上展示的节点（等距排列） */
export interface ProgressDisplayNode {
  thresholdUsdt: number
  isMilestone: boolean
  milestone?: ActivityMilestone
  /** 交易量已达到该节点 */
  completed: boolean
  /** 下一档常规奖励节点（即将完成） */
  isUpcoming: boolean
}

export interface ActivityProgressView {
  completedLevels: number
  nextRegularThreshold: number
  progressPercent: number
  /** 等距展示节点（最多 6；未完成里程碑优先，已完成可省略） */
  displayNodes: ProgressDisplayNode[]
  /** 离当前进度最近的里程碑（最多 2 个，供标签区） */
  nearestMilestones: ProgressMilestoneMarker[]
  nextMilestone: ProgressMilestoneMarker | null
}

/** 接口常把金额打成 string，比较前必须转 number，否则会走字典序（如 "4184109" < "50000"） */
function toAmount(value: unknown) {
  const amount = $b(value ?? 0)
  if (!amount.isFinite() || amount.isNaN())
    return 0
  return amount.toNumber()
}

function normalizeMilestone(milestone: ActivityMilestone): ActivityMilestone {
  return {
    ...milestone,
    thresholdUsdt: toAmount(milestone.thresholdUsdt),
    rewardAmount: milestone.rewardAmount == null ? null : toAmount(milestone.rewardAmount),
    rewardDurationDays: milestone.rewardDurationDays == null
      ? null
      : toAmount(milestone.rewardDurationDays)
  }
}

function pickNearestMilestones(
  milestones: ActivityMilestone[],
  totalVolumeUsdt: number,
  completedCodes: Set<string>,
  count: number
): ProgressMilestoneMarker[] {
  if (!milestones.length || count <= 0)
    return []

  const scored = milestones.map(milestone => ({
    milestone,
    completed: completedCodes.has(milestone.code),
    distance: Math.abs(milestone.thresholdUsdt - totalVolumeUsdt)
  }))

  scored.sort((a, b) => {
    if (a.distance !== b.distance)
      return a.distance - b.distance
    return a.milestone.thresholdUsdt - b.milestone.thresholdUsdt
  })

  return scored
    .slice(0, count)
    .sort((a, b) => a.milestone.thresholdUsdt - b.milestone.thresholdUsdt)
    .map(({ milestone, completed }) => ({ milestone, completed }))
}

/**
 * 以「下一档」为锚生成最多 maxNodes 个常规档位；
 * 仅强制并入未完成里程碑（永不挤掉下一档）；
 * 已完成里程碑不强制展示，仅在节点不足 maxNodes 时补齐。
 */
function buildDisplayThresholds(params: {
  totalVolumeUsdt: number
  volumeUnitUsdt: number
  nextLevel: number
  maxNodes: number
  requiredMilestoneThresholds: number[]
  optionalMilestoneThresholds: number[]
}): number[] {
  const {
    totalVolumeUsdt,
    volumeUnitUsdt,
    nextLevel,
    maxNodes,
    requiredMilestoneThresholds,
    optionalMilestoneThresholds
  } = params
  const nextRegularThreshold = nextLevel * volumeUnitUsdt
  const requiredSet = new Set(requiredMilestoneThresholds)

  const startLevel = Math.max(1, nextLevel - (maxNodes - 1))
  const endLevel = startLevel + maxNodes - 1
  let thresholds = [] as number[]
  for (let level = startLevel; level <= endLevel; level += 1)
    thresholds.push(level * volumeUnitUsdt)

  for (const milestoneThreshold of requiredMilestoneThresholds) {
    if (thresholds.includes(milestoneThreshold))
      continue
    if (thresholds.length < maxNodes) {
      thresholds.push(milestoneThreshold)
      continue
    }

    const replaceIndex = findReplaceableIndex({
      thresholds,
      origin: totalVolumeUsdt,
      milestoneThreshold,
      protectedThresholds: new Set([nextRegularThreshold, ...requiredSet])
    })
    if (replaceIndex >= 0)
      thresholds[replaceIndex] = milestoneThreshold
  }

  thresholds = [...new Set(thresholds)].sort((a, b) => a - b)

  if (thresholds.length > maxNodes) {
    const kept = new Set<number>([nextRegularThreshold, ...requiredMilestoneThresholds])
    const rest = thresholds
      .filter(threshold => !kept.has(threshold))
      .sort((a, b) => Math.abs(a - totalVolumeUsdt) - Math.abs(b - totalVolumeUsdt))
    for (const threshold of rest) {
      if (kept.size >= maxNodes)
        break
      kept.add(threshold)
    }
    thresholds = [...kept].sort((a, b) => a - b)
  }

  if (thresholds.length < maxNodes) {
    for (const milestoneThreshold of optionalMilestoneThresholds) {
      if (thresholds.length >= maxNodes)
        break
      if (!thresholds.includes(milestoneThreshold))
        thresholds.push(milestoneThreshold)
    }
    thresholds = [...new Set(thresholds)].sort((a, b) => a - b)
  }

  // 仍不足时，向两侧补常规档位
  let lowerLevel = Math.min(...thresholds.map(threshold => threshold / volumeUnitUsdt))
  let upperLevel = Math.max(...thresholds.map(threshold => threshold / volumeUnitUsdt))
  while (thresholds.length < maxNodes) {
    const canLower = lowerLevel > 1
    const nextUpper = (upperLevel + 1) * volumeUnitUsdt
    if (canLower) {
      lowerLevel -= 1
      thresholds.push(lowerLevel * volumeUnitUsdt)
    } else {
      upperLevel += 1
      thresholds.push(nextUpper)
    }
    thresholds = [...new Set(thresholds)].sort((a, b) => a - b)
  }

  if (thresholds.length > maxNodes) {
    const kept = new Set<number>([nextRegularThreshold, ...requiredMilestoneThresholds])
    const rest = thresholds
      .filter(threshold => !kept.has(threshold))
      .sort((a, b) => Math.abs(a - totalVolumeUsdt) - Math.abs(b - totalVolumeUsdt))
    for (const threshold of rest) {
      if (kept.size >= maxNodes)
        break
      kept.add(threshold)
    }
    thresholds = [...kept].sort((a, b) => a - b)
  }

  return thresholds
}

/** 在可替换节点中，优先同侧、离当前进度最远的非保护节点 */
function findReplaceableIndex(params: {
  thresholds: number[]
  origin: number
  milestoneThreshold: number
  protectedThresholds: Set<number>
}) {
  const { thresholds, origin, milestoneThreshold, protectedThresholds } = params
  const milestoneSide = Math.sign(milestoneThreshold - origin) || 1
  const candidates = thresholds
    .map((threshold, index) => ({ threshold, index }))
    .filter(({ threshold }) => !protectedThresholds.has(threshold))

  if (!candidates.length)
    return -1

  const sameSide = candidates.filter(
    ({ threshold }) => (Math.sign(threshold - origin) || 1) === milestoneSide
  )
  const pool = sameSide.length ? sameSide : candidates

  let replaceIndex = -1
  let maxDistance = -1
  pool.forEach(({ threshold, index }) => {
    const distance = Math.abs(threshold - origin)
    if (distance > maxDistance) {
      maxDistance = distance
      replaceIndex = index
    }
  })
  return replaceIndex
}

/**
 * 根据接口配置与用户交易量，生成进度条展示数据。
 * - 常规间隔 = volumeUnitUsdt
 * - 最多 6 个等距节点；未完成里程碑强制展示，已完成里程碑可省略（仅补位时展示）
 */
export function buildActivityProgress(params: {
  totalVolumeUsdt: number
  volumeUnitUsdt: number
  milestones: ActivityMilestone[]
  completedMilestoneCodes: string[]
  maxUnitNodes?: number
  nearestMilestoneCount?: number
}): ActivityProgressView | null {
  const {
    milestones: rawMilestones,
    completedMilestoneCodes,
    maxUnitNodes = MAX_PROGRESS_UNIT_NODES,
    nearestMilestoneCount = NEAREST_MILESTONE_COUNT
  } = params

  const totalVolumeUsdt = toAmount(params.totalVolumeUsdt)
  const volumeUnitUsdt = toAmount(params.volumeUnitUsdt)
  const milestones = rawMilestones.map(normalizeMilestone)

  if (!volumeUnitUsdt || volumeUnitUsdt <= 0)
    return null

  const completedCodes = new Set(completedMilestoneCodes)
  const completedLevels = Math.floor(totalVolumeUsdt / volumeUnitUsdt)
  const nextLevel = completedLevels + 1
  const nextRegularThreshold = nextLevel * volumeUnitUsdt
  const progressInUnit = totalVolumeUsdt % volumeUnitUsdt
  const progressPercent = (progressInUnit / volumeUnitUsdt) * 100

  const nearestMilestones = pickNearestMilestones(
    milestones,
    totalVolumeUsdt,
    completedCodes,
    nearestMilestoneCount
  )

  const requiredMilestoneThresholds = nearestMilestones
    .filter(item => !item.completed)
    .map(item => item.milestone.thresholdUsdt)
  const optionalMilestoneThresholds = nearestMilestones
    .filter(item => item.completed)
    .map(item => item.milestone.thresholdUsdt)
    .sort((a, b) => Math.abs(a - totalVolumeUsdt) - Math.abs(b - totalVolumeUsdt))

  const milestoneByThreshold = new Map(
    milestones.map(milestone => [milestone.thresholdUsdt, milestone])
  )

  const displayThresholds = buildDisplayThresholds({
    totalVolumeUsdt,
    volumeUnitUsdt,
    nextLevel,
    maxNodes: maxUnitNodes,
    requiredMilestoneThresholds,
    optionalMilestoneThresholds
  })

  const displayNodes: ProgressDisplayNode[] = displayThresholds.map(thresholdUsdt => {
    const milestone = milestoneByThreshold.get(thresholdUsdt)
    const isMilestone = Boolean(milestone)
    const completed = isMilestone
      ? completedCodes.has(milestone!.code)
      : totalVolumeUsdt >= thresholdUsdt
    return {
      thresholdUsdt,
      isMilestone,
      milestone,
      completed,
      isUpcoming: thresholdUsdt === nextRegularThreshold && !completed
    }
  })

  const upcoming = milestones
    .filter(item => !completedCodes.has(item.code))
    .sort((a, b) => a.thresholdUsdt - b.thresholdUsdt)
  const nextMilestoneItem = upcoming[0]
  const nextMilestone = nextMilestoneItem
    ? { milestone: nextMilestoneItem, completed: false }
    : null

  return {
    completedLevels,
    nextRegularThreshold,
    progressPercent,
    displayNodes,
    nearestMilestones,
    nextMilestone
  }
}

/** 等距节点下，按数值插值当前进度的视觉位置（0-100） */
export function interpolateEqualSpacingPosition(
  value: number,
  nodes: { thresholdUsdt: number }[],
  options?: { startPercent?: number, endPercent?: number }
) {
  const startPercent = options?.startPercent ?? 0
  const endPercent = options?.endPercent ?? 100
  const span = endPercent - startPercent
  const amount = toAmount(value)

  if (!nodes.length)
    return startPercent

  const thresholds = nodes.map(node => toAmount(node.thresholdUsdt))
  const positions = thresholds.map((_, index) => {
    if (thresholds.length === 1)
      return startPercent + span / 2
    return startPercent + (index / (thresholds.length - 1)) * span
  })

  if (amount <= 0)
    return 0
  if (amount <= thresholds[0]) {
    const ratio = amount / thresholds[0]
    return ratio * positions[0]
  }

  const lastIndex = thresholds.length - 1
  if (amount >= thresholds[lastIndex])
    return positions[lastIndex]

  for (let index = 0; index < lastIndex; index += 1) {
    const left = thresholds[index]
    const right = thresholds[index + 1]
    if (amount >= left && amount <= right) {
      const ratio = (amount - left) / (right - left)
      return positions[index] + ratio * (positions[index + 1] - positions[index])
    }
  }

  return positions[lastIndex]
}

/** 已完成节点在等距轴上的最右位置 */
export function completedFillPercent(
  nodes: ProgressDisplayNode[],
  options?: { startPercent?: number, endPercent?: number }
) {
  const startPercent = options?.startPercent ?? 0
  const endPercent = options?.endPercent ?? 100
  const span = endPercent - startPercent
  const lastCompletedIndex = nodes.map(node => node.completed).lastIndexOf(true)
  if (lastCompletedIndex < 0)
    return 0
  if (nodes.length === 1)
    return startPercent + span / 2
  return startPercent + (lastCompletedIndex / (nodes.length - 1)) * span
}
