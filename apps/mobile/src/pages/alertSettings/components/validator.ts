import { $t } from '@/utils'
import { checkAddress } from '@/utils/chainInfo'

export function validateCoin(formData: any) {
  return (value: string) => {
    // 价格/资金流等用 vsTokenId；部分监控仍用 keyword
    const hasToken = !!(
      value
      || formData.value.vsTokenId
      || formData.value.keyword
      || formData.value.symbol
    )
    if (!hasToken) {
      return Promise.reject(new Error($t('message.pleaseSelectToken')))
    }
    return Promise.resolve()
  }
}

export function validateCoins(formData: any) {
  return (value: string[]) => {
    if (!formData.value.keywords || formData.value.keywords.length === 0) {
      return Promise.reject(new Error($t('message.pleaseSelectToken')))
    }
    return Promise.resolve()
  }
}

export function validateFixedPrice() {
  return (value: any) => {
    if (value == null || value === '') {
      return Promise.reject(new Error($t('message.inputTriggerPrice')))
    }
    const numValue = Number(value)
    if (Number.isNaN(numValue) || numValue <= 0) {
      return Promise.reject(new Error($t('message.triggerPriceMustBePositive')))
    }
    return Promise.resolve()
  }
}

export function validateChange(formData: any) {
  return (value: any) => {
    if (value == null || value === '') {
      const message = formData.value.timeType.includes('GAINS') ? $t('message.inputGainRange') : $t('message.inputDeclineRange')
      return Promise.reject(new Error(message))
    }
    const numValue = Number(value)
    if (Number.isNaN(numValue) || numValue <= 0) {
      return Promise.reject(new Error($t('message.changeRangeMustBePositive')))
    }
    return Promise.resolve()
  }
}

export function validateThresholdPrice() {
  return (value: any) => {
    if (value != null && value !== '') {
      const numValue = Number(value)
      if (Number.isNaN(numValue) || numValue <= 0) {
        return Promise.reject(new Error($t('message.activatePriceMustBePositive')))
      }
    }
    return Promise.resolve()
  }
}

export function validateInterval() {
  return (value: any) => {
    if (value == null || value === '') {
      return Promise.reject(new Error($t('message.pleaseSelectAlertInterval')))
    }
    return Promise.resolve()
  }
}

export function validateAlertMethod(formData: any) {
  return (value: any) => {
    if (!formData.value.popUps && !formData.value.email) {
      return Promise.reject(new Error($t('message.pleaseSelectAtLeastOneMethod')))
    }
    return Promise.resolve()
  }
}

export function validateGainsDecline(formData: any) {
  return (value: any) => {
    const { gains, decline } = formData.value
    const gainsValue = Number(gains)
    const declineValue = Number(decline)

    if (!gains && !decline) {
      return Promise.reject(new Error($t('message.gainsDeclineAtLeastOne')))
    }

    if ((gains && gainsValue <= 0) || (decline && declineValue <= 0)) {
      return Promise.reject(new Error($t('message.changeRangeMustBePositive')))
    }

    return Promise.resolve()
  }
}

export function validateInflow() {
  return (value: any) => {
    if (value == null || value === '') {
      return Promise.reject(new Error($t('message.pleaseInputMaxCapital')))
    }
    return Promise.resolve()
  }
}

export function validateVolume() {
  return (value: any) => {
    if (value == null || value === '') {
      return Promise.reject(new Error($t('message.pleaseInputMaxVolume')))
    }
    const numValue = Number(value)
    if (Number.isNaN(numValue) || numValue < 0) {
      return Promise.reject(new Error($t('message.mustBePositiveNumber')))
    }
    return Promise.resolve()
  }
}

export function validateAmount(formData: any) {
  return (value: any) => {
    const { minAmount, maxAmount } = formData.value
    const minAmountValue = Number(minAmount)
    const maxAmountValue = Number(maxAmount)

    if (!minAmount || minAmountValue < 1000000) {
      return Promise.reject(new Error($t('signal.minAmount')))
    }
    if (maxAmount && maxAmountValue <= minAmountValue) {
      return Promise.reject(new Error($t('message.maxAmountMustBeGreaterThanMinAmount')))
    }
    return Promise.resolve()
  }
}

export function validateAddress() {
  return (value: any) => {
    if (checkAddress(value)) {
      return Promise.resolve()
    }
    return Promise.reject(new Error($t('signal.inputAddress')))
  }
}

export function validateTimes(formData: any) {
  return (value: any) => {
    if (!formData.value.times || formData.value.times.length < 4) {
      return Promise.reject(new Error($t('monitor.pleaseSelectAtLeast4Periods')))
    }
    return Promise.resolve()
  }
}
