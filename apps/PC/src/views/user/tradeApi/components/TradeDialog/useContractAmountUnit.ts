import type { ContractAmountInputMode, ContractAmountUnit } from './types'
import { TRADE_DIALOG_MARGIN_COIN, truncateTradeDialogValue } from './config'
import { buildTradeDialogStepFromPrecision } from './tradeDialogHelpers'

const CONTRACT_PERCENT_INPUT_PRECISION = 0

interface UseContractAmountUnitOptions {
  getQuantity: () => string
  setQuantity: (value: string) => void
  getCost: () => string
  setCost: (value: string) => void
  getValue: () => string
  setValue: (value: string) => void
  getAmountUnit: () => ContractAmountUnit
  getAmountInputMode: () => ContractAmountInputMode
  getPercent: () => number
  setPercent: (value: number) => void
  setAmountInputMode: (mode: ContractAmountInputMode) => void
  setHasManualAmountInput: (value: boolean) => void
  getDisplaySymbol: () => string
  getQuantityPrecision: () => number
  getPricePrecision: () => number
}

export function useContractAmountUnit(options: UseContractAmountUnitOptions) {
  const isPercentInput = computed(() =>
    options.getAmountInputMode() === 'percent'
  )

  const amountDisplayUnit = computed(() => {
    const unit = options.getAmountUnit()

    if (unit === 'quantity')
      return options.getDisplaySymbol() || 'BTC'

    return TRADE_DIALOG_MARGIN_COIN
  })

  const amountInputPrecision = computed(() => {
    if (isPercentInput.value)
      return CONTRACT_PERCENT_INPUT_PRECISION

    return options.getAmountUnit() === 'quantity'
      ? options.getQuantityPrecision()
      : options.getPricePrecision()
  })

  const amountInputStep = computed(() =>
    buildTradeDialogStepFromPrecision(amountInputPrecision.value)
  )

  const amountInputLabel = computed(() => {
    const labelKeyMap: Record<ContractAmountUnit, string> = {
      quantity: 'user.tradeDialogContractUnitQuantityLabel',
      cost: 'user.tradeDialogContractUnitCostLabel',
      value: 'user.tradeDialogContractUnitValueLabel'
    }

    return $t(labelKeyMap[options.getAmountUnit()])
  })

  const amountPercentDisplayValue = computed(() =>
    isPercentInput.value && options.getPercent()
      ? `${options.getPercent()}%`
      : ''
  )

  function truncateActiveFieldValue(value: string) {
    if (!value)
      return ''

    const precision = isPercentInput.value
      ? CONTRACT_PERCENT_INPUT_PRECISION
      : options.getAmountUnit() === 'quantity'
        ? options.getQuantityPrecision()
        : options.getPricePrecision()

    return truncateTradeDialogValue(value, precision)
  }

  function exitPercentInputMode() {
    if (options.getAmountInputMode() === 'percent')
      options.setAmountInputMode('manual')
  }

  function handlePercentDisplayClick() {
    exitPercentInputMode()
    options.setPercent(0)
    options.setHasManualAmountInput(false)
  }

  const displayAmount = computed({
    get() {
      if (isPercentInput.value)
        return options.getPercent() ? String(options.getPercent()) : ''

      const unit = options.getAmountUnit()

      if (unit === 'cost')
        return options.getCost()

      if (unit === 'value')
        return options.getValue()

      return options.getQuantity()
    },
    set(value: string) {
      exitPercentInputMode()
      options.setPercent(0)
      options.setHasManualAmountInput(Boolean(value))

      const unit = options.getAmountUnit()
      const normalized = truncateActiveFieldValue(value)

      if (unit === 'cost') {
        options.setCost(normalized)
        return
      }

      if (unit === 'value') {
        options.setValue(normalized)
        return
      }

      options.setQuantity(normalized)
    }
  })

  return {
    amountDisplayUnit,
    amountInputLabel,
    amountInputPrecision,
    amountInputStep,
    amountPercentDisplayValue,
    displayAmount,
    handlePercentDisplayClick
  }
}
