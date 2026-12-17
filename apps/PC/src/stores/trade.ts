import type { ContractAmountUnit, MarginMode } from '@/views/user/tradeApi/components/TradeDialog/types'
import { useLocalStorage } from '@vueuse/core'
import { defineStore } from 'pinia'

const TRADE_CONTRACT_SYMBOL_PREFERENCES_KEY = 'valulu-trade-contract-symbol-preferences'
const CONTRACT_AMOUNT_UNITS = new Set<ContractAmountUnit>(['quantity', 'cost', 'value'])
const MARGIN_MODES = new Set<MarginMode>(['cross', 'isolated'])

export interface TradeContractSymbolPreference {
  contractAmountUnit?: ContractAmountUnit
  marginMode?: MarginMode
  leverage?: string
}

function normalizeTradeSymbol(symbol: string | null | undefined) {
  return symbol?.trim().toUpperCase() ?? ''
}

function normalizeContractAmountUnit(value: unknown): ContractAmountUnit | undefined {
  return typeof value === 'string' && CONTRACT_AMOUNT_UNITS.has(value as ContractAmountUnit)
    ? value as ContractAmountUnit
    : void 0
}

function normalizeMarginMode(value: unknown): MarginMode | undefined {
  return typeof value === 'string' && MARGIN_MODES.has(value as MarginMode)
    ? value as MarginMode
    : void 0
}

function normalizeLeverage(value: unknown) {
  if (value === void 0 || value === null)
    return void 0

  const text = String(value).trim()
  if (!text)
    return void 0

  const numeric = Number(text)
  if (!Number.isFinite(numeric) || numeric <= 0)
    return void 0

  return text
}

function normalizeContractSymbolPreference(value: unknown): TradeContractSymbolPreference | null {
  if (!value || typeof value !== 'object')
    return null

  const preference = value as TradeContractSymbolPreference
  const normalized: TradeContractSymbolPreference = {}
  const contractAmountUnit = normalizeContractAmountUnit(preference.contractAmountUnit)
  const marginMode = normalizeMarginMode(preference.marginMode)
  const leverage = normalizeLeverage(preference.leverage)

  if (contractAmountUnit)
    normalized.contractAmountUnit = contractAmountUnit

  if (marginMode)
    normalized.marginMode = marginMode

  if (leverage)
    normalized.leverage = leverage

  return Object.keys(normalized).length ? normalized : null
}

export const useTradeStore = defineStore('trade', () => {
  const contractSymbolPreferences = useLocalStorage<Record<string, TradeContractSymbolPreference>>(
    TRADE_CONTRACT_SYMBOL_PREFERENCES_KEY,
    {}
  )

  function getContractSymbolPreference(symbol: string | null | undefined) {
    const key = normalizeTradeSymbol(symbol)
    if (!key)
      return null

    return normalizeContractSymbolPreference(contractSymbolPreferences.value[key])
  }

  function patchContractSymbolPreference(
    symbol: string | null | undefined,
    patch: TradeContractSymbolPreference
  ) {
    const key = normalizeTradeSymbol(symbol)
    if (!key)
      return

    const normalized = normalizeContractSymbolPreference({
      ...getContractSymbolPreference(key),
      ...patch
    })

    if (!normalized)
      return

    contractSymbolPreferences.value = {
      ...contractSymbolPreferences.value,
      [key]: normalized
    }
  }

  function setContractAmountUnit(symbol: string | null | undefined, unit: ContractAmountUnit) {
    if (!normalizeContractAmountUnit(unit))
      return

    patchContractSymbolPreference(symbol, { contractAmountUnit: unit })
  }

  function setContractMarginMode(symbol: string | null | undefined, marginMode: MarginMode) {
    if (!normalizeMarginMode(marginMode))
      return

    patchContractSymbolPreference(symbol, { marginMode })
  }

  function setContractLeverage(symbol: string | null | undefined, leverage: string | number) {
    const normalized = normalizeLeverage(leverage)
    if (!normalized)
      return

    patchContractSymbolPreference(symbol, { leverage: normalized })
  }

  return {
    contractSymbolPreferences,
    getContractSymbolPreference,
    patchContractSymbolPreference,
    setContractAmountUnit,
    setContractMarginMode,
    setContractLeverage
  }
})
