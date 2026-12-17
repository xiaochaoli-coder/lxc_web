export interface PointsTier {
  requiredDays: number
  rewardPoints: number
}

export function getNextPointsTier(tiers: PointsTier[], current: number) {
  return [...tiers].sort((a, b) => a.requiredDays - b.requiredDays).find(tier => tier.requiredDays > current)
}

export function getPointsTierHint(options: {
  current: number
  tiers: PointsTier[]
  t: (key: string, params?: Record<string, unknown>) => string
}) {
  const next = getNextPointsTier(options.tiers, options.current)
  if (!next)
    return ''
  const need = Math.max(0, next.requiredDays - options.current)
  return options.t('points.tierNeedNCumulative', { n: need, extra: next.rewardPoints })
}
