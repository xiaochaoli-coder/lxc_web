/** 活动中心里程碑奖励类型 */
export type ActivityMilestoneRewardType = 'VALUECLAW_CREDIT' | 'SVIP_VOUCHER'

/** API 绑定奖励状态 */
export type BindingRewardStatus = 'UNBOUND' | 'ELIGIBLE' | 'CLAIMED'

/** 活动结算身份 */
export type ActivityMemberTier = 'NORMAL' | 'VIP' | 'SVIP'

export interface ActivityMilestone {
  code: string
  thresholdUsdt: number
  rewardType: ActivityMilestoneRewardType
  rewardAmount: number | null
  rewardDurationDays: number | null
}

export interface ActivityCenterConfig {
  settlementEnabled: boolean
  bindingRewardCredit: number
  volumeUnitUsdt: number
  normalRewardCredit: number
  vipRewardCredit: number
  svipRewardCredit: number
  milestones: ActivityMilestone[]
}

export interface ActivityCenterStatus {
  settlementEnabled: boolean
  config: ActivityCenterConfig | null
  apiBound: boolean
  bindingRewardClaimed: boolean
  bindingRewardStatus: BindingRewardStatus
  totalVolumeUsdt: number
  memberTier: ActivityMemberTier
  currentRegularRewardCredit: number | null
  earnedCredit: number
  completedMilestoneCodes: string[]
}
