import { addDaysYmd } from './utils'

export interface SignTierItem {
  tierType?: number
  requiredDays: number
  rewardPoints: number
  achieved?: boolean
}

export interface TierBubbleResult {
  cellIndex: number
  rewardPoints: number
  tierDate: string
}

/**
 * 计算下一连续阶梯奖励落在 7 日窗口的哪一格，用于悬浮 +N 展示。
 */
export function resolveTierBubbleForWeek(
  windowDates: string[],
  todayYmd: string,
  continuousDays: number,
  todaySigned: boolean,
  tiers: SignTierItem[]
): TierBubbleResult | null {
  const continuousTiers = tiers
    .filter(tier => tier.tierType === 1)
    .sort((a, b) => Number(a.requiredDays) - Number(b.requiredDays))

  const nextTier = continuousTiers.find(tier => continuousDays < Number(tier.requiredDays))
  if (!nextTier) return null

  const daysUntilUnlock = Math.max(0, Number(nextTier.requiredDays) - continuousDays - (todaySigned ? 0 : 1))
  const tierDate = addDaysYmd(todayYmd, daysUntilUnlock)
  const cellIndex = windowDates.indexOf(tierDate)
  if (cellIndex < 0) return null

  return {
    cellIndex,
    rewardPoints: Math.max(0, Math.round(Number(nextTier.rewardPoints) || 0)),
    tierDate
  }
}

export function nextContinuousMilestoneHint(
  continuousDays: number,
  tiers: SignTierItem[]
): { need: number, extra: number } | null {
  const continuousTiers = tiers
    .filter(tier => tier.tierType === 1)
    .sort((a, b) => Number(a.requiredDays) - Number(b.requiredDays))

  const nextTier = continuousTiers.find(tier => continuousDays < Number(tier.requiredDays))
  if (!nextTier) return null

  const need = Number(nextTier.requiredDays) - continuousDays
  if (need <= 0) return null

  return {
    need,
    extra: Math.max(0, Math.round(Number(nextTier.rewardPoints) || 0))
  }
}
