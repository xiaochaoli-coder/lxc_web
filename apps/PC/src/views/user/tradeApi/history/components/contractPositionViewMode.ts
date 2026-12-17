export type ContractPositionViewMode = 'detail' | 'compact'

export const CONTRACT_POSITION_VIEW_MODE_STORAGE_KEY = 'contract-position-view-mode'

export function resolveContractPositionViewMode(value: unknown): ContractPositionViewMode {
  return value === 'compact' ? 'compact' : 'detail'
}
