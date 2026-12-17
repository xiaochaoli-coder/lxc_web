import type { TradeApiOverviewPageResult } from '@valulu/api/tradeApi'

export interface TradeCredentialFilterOption {
  label: string
  value: string
}

export function normalizeTradeCredentialFilterOptions(
  list: TradeApiOverviewPageResult[],
  options?: {
    includeOther?: boolean
  }
): TradeCredentialFilterOption[] {
  const { includeOther = false } = options ?? {}

  return list
    .filter(item => includeOther || item.id !== 'OTHER')
    .slice()
    .sort((left, right) => Number(right.isDefault || 0) - Number(left.isDefault || 0))
    .map(item => ({
      label: item.label || item.apiKeyMasked || String(item.id),
      value: String(item.id)
    }))
}

export function resolveTradeCredentialFilterSelection(
  list: TradeApiOverviewPageResult[],
  currentCredentialId: string,
  options?: {
    includeOther?: boolean
  }
) {
  const normalizedOptions = normalizeTradeCredentialFilterOptions(list, options)

  if (!normalizedOptions.length)
    return ''

  if (!currentCredentialId || !normalizedOptions.some(option => option.value === currentCredentialId))
    return normalizedOptions[0].value

  return currentCredentialId
}
