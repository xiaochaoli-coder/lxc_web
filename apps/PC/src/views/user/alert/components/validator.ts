import type { CustomValidator } from 'tdesign-vue-next'
import { $t } from '@/utils'
import { checkAddress } from '@/utils/chainInfo'

// 验证币种选择
export function validateCoin(): CustomValidator {
  return (val: any) => {
    if (!val) {
      return {
        result: false,
        message: $t('message.pleaseSelectToken'),
        type: 'error'
      }
    }
    return { result: true, message: '', type: 'success' }
  }
}

// 验证多币种选择
export function validateCoins(): CustomValidator {
  return (val: any) => {
    if (!val || val.length === 0) {
      return {
        result: false,
        message: $t('message.pleaseSelectToken'),
        type: 'error'
      }
    }
    return { result: true, message: '', type: 'success' }
  }
}

// 验证固定价格
export function validateFixedPrice(): CustomValidator {
  return (val: any) => {
    if (val == null || val === '') {
      return {
        result: false,
        message: $t('message.inputTriggerPrice'),
        type: 'error'
      }
    }
    const numValue = Number(val)
    if (Number.isNaN(numValue) || numValue <= 0) {
      return {
        result: false,
        message: $t('message.triggerPriceMustBePositive'),
        type: 'error'
      }
    }
    return { result: true, message: '', type: 'success' }
  }
}

// 验证涨跌幅
export function validateChange(formData: any): CustomValidator {
  return (val: any) => {
    if (val == null || val === '') {
      return {
        result: false,
        message: formData.value.timeType.includes('GAINS') ? $t('message.inputGainRange') : $t('message.inputDeclineRange'),
        type: 'error'
      }
    }
    const numValue = Number(val)
    if (Number.isNaN(numValue) || numValue <= 0) {
      return {
        result: false,
        message: $t('message.changeRangeMustBePositive'),
        type: 'error'
      }
    }
    return { result: true, message: '', type: 'success' }
  }
}

// 验证激活价格
export function validateThresholdPrice(): CustomValidator {
  return (val: any) => {
    if (val != null && val !== '') {
      const numValue = Number(val)
      if (Number.isNaN(numValue) || numValue <= 0) {
        return {
          result: false,
          message: $t('message.activatePriceMustBePositive'),
          type: 'error'
        }
      }
    }
    return { result: true, message: '', type: 'success' }
  }
}

// 验证预警间隔
export function validateInterval(): CustomValidator {
  return (val: any) => {
    if (val == null || val === '') {
      return {
        result: false,
        message: $t('message.pleaseSelectAlertInterval'),
        type: 'error'
      }
    }
    return { result: true, message: '', type: 'success' }
  }
}

// 验证告警方式（至少选择一种）
export function validateAlertMethod(formData: any): CustomValidator {
  return (val: any) => {
    if (!formData.value.popUps && !formData.value.email) {
      return {
        result: false,
        message: $t('message.pleaseSelectAtLeastOneMethod'),
        type: 'error'
      }
    }
    return { result: true, message: '', type: 'success' }
  }
}

// 验证涨跌幅（至少填一个）
export function validateGainsDecline(formData: any): CustomValidator {
  return (val: any) => {
    const { gains, decline } = formData.value
    const gainsValue = Number(gains)
    const declineValue = Number(decline)

    if (!gains && !decline) {
      return {
        result: false,
        message: $t('message.gainsDeclineAtLeastOne'),
        type: 'error'
      }
    }

    if ((gains && gainsValue <= 0) || (decline && declineValue <= 0)) {
      return {
        result: false,
        message: $t('message.changeRangeMustBePositive'),
        type: 'error'
      }
    }

    return { result: true, message: '', type: 'success' }
  }
}

// 验证资金流
export function validateInflow(): CustomValidator {
  return (val: any) => {
    if (val == null || val === '') {
      return {
        result: false,
        message: $t('message.pleaseInputMaxCapital'),
        type: 'error'
      }
    }
    return { result: true, message: '', type: 'success' }
  }
}

// 验证成交量
export function validateVolume(): CustomValidator {
  return (val: any) => {
    if (val == null || val === '') {
      return {
        result: false,
        message: $t('message.pleaseInputMaxVolume'),
        type: 'error'
      }
    }
    const numValue = Number(val)
    if (Number.isNaN(numValue) || numValue < 0) {
      return {
        result: false,
        message: $t('message.mustBePositiveNumber'),
        type: 'error'
      }
    }
    return { result: true, message: '', type: 'success' }
  }
}

// 验证金额范围
export function validateAmount(formData: any): CustomValidator {
  return (val: any) => {
    const { minAmount, maxAmount } = formData.value
    const minAmountValue = Number(minAmount)
    const maxAmountValue = Number(maxAmount)

    if (!minAmount || minAmountValue < 1000000) {
      return {
        result: false,
        message: $t('signal.minAmount'),
        type: 'error'
      }
    }
    if (maxAmount && maxAmountValue <= minAmountValue) {
      return {
        result: false,
        message: $t('message.maxAmountMustBeGreaterThanMinAmount'),
        type: 'error'
      }
    }
    return { result: true, message: '', type: 'success' }
  }
}

// 验证地址格式
export function validateAddress(): CustomValidator {
  return (val: any) => {
    if (checkAddress(val)) {
      return { result: true, message: '', type: 'success' }
    }
    return {
      result: false,
      message: $t('signal.inputAddress'),
      type: 'error'
    }
  }
}

// 验证时间周期（至少选择4个）
export function validateTimes(): CustomValidator {
  return (val: any) => {
    if (!val || val.length < 4) {
      return {
        result: false,
        message: $t('message.pleaseSelectAtLeast4Periods'),
        type: 'error'
      }
    }
    return { result: true, message: '', type: 'success' }
  }
}
