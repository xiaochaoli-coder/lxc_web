import { UserPermissionType } from '@valulu/enums'
import { $t } from '@/utils'

const periodTypeRawToI18nKey: Record<string, 'community.rankWeek' | 'community.rankMonth' | 'community.rankQuarter'> = {
  week: 'community.rankWeek',
  month: 'community.rankMonth',
  quarter: 'community.rankQuarter'
}

export interface CommunityLeaderboardExt {
  periodType?: string
  rewardTier?: number | string
}

export function getPermissionTypeName(permissionType: number): string {
  const typeToName: Record<number, string> = {
    [UserPermissionType.NORMAL]: $t('user.permissionNormal'),
    [UserPermissionType.VIP]: $t('user.permissionVip'),
    [UserPermissionType.VIP_PRO]: $t('user.permissionVipPro'),
    [UserPermissionType.VIP_EXPERIENCE]: $t('user.permissionVipTrial'),
    [UserPermissionType.VIP_PRO_EXPERIENCE]: $t('user.permissionVipProTrial')
  }
  return typeToName[permissionType] ?? ''
}

export function formatLeaderboardPeriodType(raw: string | undefined): string {
  if (!raw) return ''
  const key = periodTypeRawToI18nKey[raw.toLowerCase()]
  if (key) return $t(key)
  return raw
}

export function parseCommunityLeaderboardExt(ext: string): CommunityLeaderboardExt {
  try {
    return JSON.parse(ext || '{}') as CommunityLeaderboardExt
  } catch {
    return {}
  }
}

export function buildCommunityLeaderboardRewardName(duration: number, permissionType: number): string {
  return $t('benefit.systemBenefitCardTitle', {
    n: duration,
    permissionType: getPermissionTypeName(permissionType)
  })
}

export function buildCommunityLeaderboardRewardDialogMessage(
  duration: number,
  permissionType: number,
  ext: string
): string {
  const extInfo = parseCommunityLeaderboardExt(ext)
  const periodType = formatLeaderboardPeriodType(extInfo.periodType)
  const rewardTier = extInfo.rewardTier ?? ''
  const rewardName = buildCommunityLeaderboardRewardName(duration, permissionType)
  return $t('benefit.communityLeaderboardRewardDialogMessage', {
    periodType,
    rewardTier,
    rewardName
  })
}
