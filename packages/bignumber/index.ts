import { LocaleType } from '@valulu/enums'
import BigNumber from 'bignumber.js'

export interface ToPriceOption {
  ellipsis?: boolean
  validNumber?: number
}

export interface ToFormatKMBOption {
  locale?: LocaleType
  decimalPlaces?: number
}

declare module 'bignumber.js' {
  export interface BigNumber {
    toFormatKMB: (decimalPlaces?: ToFormatKMBOption) => string
    toPrice: (option?: ToPriceOption) => string
  }
}

BigNumber.config({
  FORMAT: {
    prefix: '',
    decimalSeparator: '.',
    groupSeparator: ',',
    groupSize: 3,
    secondaryGroupSize: 0,
    fractionGroupSeparator: ' ',
    fractionGroupSize: 0,
    suffix: ''
  }
})

const subscriptMap = new Map<string, string>()
subscriptMap.set('0', '₀')
subscriptMap.set('1', '₁')
subscriptMap.set('2', '₂')
subscriptMap.set('3', '₃')
subscriptMap.set('4', '₄')
subscriptMap.set('5', '₅')
subscriptMap.set('6', '₆')
subscriptMap.set('7', '₇')
subscriptMap.set('8', '₈')
subscriptMap.set('9', '₉')

const defaultToPriceOption: ToPriceOption = {
  ellipsis: true,
  validNumber: 4
}

BigNumber.prototype.toPrice = function (option: ToPriceOption = { ...defaultToPriceOption }) {
  option = Object.assign({
    ...defaultToPriceOption
  }, option)

  if (!this.absoluteValue().isLessThan(1)) {
    const formatted = this.toFixed(2).replace(/\.?0+$/, '')
    return formatted
  }

  const [integer, digit = '0'] = this.toString(10).split('.')

  function ellipsisStartZero(number = '', validNumber: number = 4) {
    return number.replace(/(0*)(\d*)/, (match, p1, p2) => {
      const valid = p2.substring(0, validNumber)
      if (p1.length < 3 || !option.ellipsis) return `${p1}${valid}`
      const ellipsisNumber = (p1.length).toString().replace(/\d/g, (match: string) => subscriptMap.get(match))
      return `0${ellipsisNumber}${valid}`
    })
  }

  return `${integer}.${ellipsisStartZero(digit, option.validNumber)}`
}

let defaultLocale: LocaleType = LocaleType.EN_US

const defaultToFormatKMBOption: ToFormatKMBOption = {
  decimalPlaces: 2
}

export function setLocale(locale: LocaleType) {
  defaultLocale = locale
}

BigNumber.prototype.toFormatKMB = function (option: ToFormatKMBOption = { ...defaultToFormatKMBOption }) {
  option = Object.assign({
    ...defaultToFormatKMBOption
  }, option)

  const { progress, units } = (function () {
    switch (option.locale ?? defaultLocale) {
      case LocaleType.ZH_CN:
        return {
          units: ['', '万', '亿', '万亿'],
          progress: 10000
        }
      case LocaleType.ZH_TW:
        return {
          units: ['', '萬', '億', '萬億'],
          progress: 10000
        }
      case LocaleType.EN_US:
        return {
          units: ['', 'K', 'M', 'B', 'T'],
          progress: 1000
        }
      default:
        return {
          units: ['', 'K', 'M', 'B', 'T'],
          progress: 1000
        }
    }
  })()

  let index = 0
  // eslint-disable-next-line ts/no-this-alias
  let result = this
  while (true) {
    if (result.absoluteValue().isLessThan(progress) || index === units.length - 1) {
      return `${result.toFormat(option.decimalPlaces)}${units[index]}`
    } else {
      result = result.div(progress)
      index++
    }
  }
}

export default BigNumber
