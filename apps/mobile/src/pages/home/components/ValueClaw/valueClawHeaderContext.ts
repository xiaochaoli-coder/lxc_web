import { $b, $t } from '@/utils'

const QUOTA_DISPLAY_PLACEHOLDER = '--'

export function formatValueClawQuotaKmb(value: unknown): string {
  if (value === undefined || value === null)
    return QUOTA_DISPLAY_PLACEHOLDER
  try {
    const numberValue = $b(value as string | number)
    if (!numberValue.isFinite())
      return QUOTA_DISPLAY_PLACEHOLDER
    return numberValue.toFormatKMB()
  } catch {
    return QUOTA_DISPLAY_PLACEHOLDER
  }
}

export interface ValueClawQuotaTooltipLines {
  total: string
  used: string
  remaining: string
}

export function getValueClawQuotaTooltipLines(quotaValue: unknown): ValueClawQuotaTooltipLines {
  const placeholder = QUOTA_DISPLAY_PLACEHOLDER
  if (!quotaValue || typeof quotaValue !== 'object') {
    return {
      total: placeholder,
      used: placeholder,
      remaining: placeholder
    }
  }
  const quotaRecord = quotaValue as Record<string, unknown>
  return {
    total: formatValueClawQuotaKmb(quotaRecord.totalQuota ?? quotaRecord.total_quota ?? quotaRecord.total),
    used: formatValueClawQuotaKmb(quotaRecord.usedQuota ?? quotaRecord.used_quota ?? quotaRecord.used),
    remaining: formatValueClawQuotaKmb(quotaRecord.remainQuota ?? quotaRecord.remain_quota ?? quotaRecord.remaining)
  }
}

export function getValueClawQuotaProgressPercent(quotaValue: unknown): number {
  if (!quotaValue || typeof quotaValue !== 'object')
    return 0
  const quotaRecord = quotaValue as Record<string, unknown>
  try {
    const totalRaw = quotaRecord.totalQuota ?? quotaRecord.total_quota ?? quotaRecord.total
    const usedRaw = quotaRecord.usedQuota ?? quotaRecord.used_quota ?? quotaRecord.used ?? 0
    const totalBn = $b(totalRaw as string | number)
    const usedBn = $b(usedRaw as string | number)
    if (!totalBn.isFinite() || totalBn.lte(0))
      return 0
    if (!usedBn.isFinite() || usedBn.lt(0))
      return 0
    const pct = usedBn.div(totalBn).times(100).toNumber()
    if (!Number.isFinite(pct))
      return 0
    return Math.min(100, Math.max(0, pct))
  } catch {
    return 0
  }
}

export function getValueClawQuotaTooltipContent(quotaValue: unknown): string {
  const lines = getValueClawQuotaTooltipLines(quotaValue)
  return [
    $t('valueClaw.quotaTooltipTotal', [lines.total]),
    $t('valueClaw.quotaTooltipUsed', [lines.used]),
    $t('valueClaw.quotaTooltipRemaining', [lines.remaining])
  ].join('\n')
}
