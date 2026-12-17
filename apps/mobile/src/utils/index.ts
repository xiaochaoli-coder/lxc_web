import type { AppBannerImageLocaleItem } from '@valulu/api/appBanner'
import type { Font, Option } from '@/components/Skeleton/types'
import bignumber from '@valulu/bignumber'
import { LocaleType } from '@valulu/enums'
import rules from '@valulu/unocss-preset/rules'
import CryptoJS from 'crypto-js'
import dayjs from 'dayjs'
import { useWotToast } from '@/hooks/useWotMessage'
import { i18n } from '@/plugins/i18n'
import { useAppStore } from '@/stores/app'
import { platformInfo } from '@/utils/platform'

export function $t(key: string, option?: Array<string> | { [key: string]: string | number }) {
  if (platformInfo.isH5) return i18n.global.t(key, option as (Parameters<typeof i18n.global.t>)[1])

  const result = i18n.global.t(key)
  if (!option) {
    return result
  } else if (Array.isArray(option)) {
    return result.replace(/{(.*?)}/g, (match, p1) => {
      return `${option[Number(p1)] || match}`
    })
  } else if (typeof option === 'object') {
    return result.replace(/{(.*?)}/g, (match, p1) => {
      return `${option[p1] || match}`
    })
  } else {
    return result
  }
}

export const $b = bignumber

export function parseBannerImageUrl(imageUrl: string, targetLocale?: LocaleType): string {
  if (!imageUrl?.trim()) return ''

  try {
    const parsed = JSON.parse(imageUrl)
    if (!Array.isArray(parsed)) return imageUrl

    const items = parsed.filter(
      (item): item is AppBannerImageLocaleItem =>
        item && typeof item === 'object' && typeof item.url === 'string' && typeof item.locale === 'string'
    )
    if (!items.length) return ''

    const { locale } = useAppStore()
    const localeKey = targetLocale || locale

    const matched = items.find(item => item.locale === localeKey)
    if (matched?.url) return matched.url

    if (localeKey !== LocaleType.EN_US) {
      const enItem = items.find(item => item.locale === LocaleType.EN_US)
      if (enItem?.url) return enItem.url
    }

    return items[0]?.url ?? ''
  } catch {
    return imageUrl
  }
}

export function parseI18nString(message: string, targetLocale?: LocaleType): string {
  try {
    const { locale } = useAppStore()
    const result = JSON.parse(message)[targetLocale || locale]
    if (result || targetLocale === LocaleType.EN_US) return result
    else return parseI18nString(message, LocaleType.EN_US)
  } catch (err) {
    if (targetLocale === LocaleType.EN_US) {
      return message
    } else {
      return parseI18nString(message, LocaleType.EN_US)
    }
  }
}

export function copyText(text: string) {
  uni
    .setClipboardData({
      data: text
    })
    .then()
}

export function addressEllipsis(address: string) {
  return centerEllipsis(address, 6, 6)
}

export function centerEllipsis(str: string, start: number, end: number = start, symbol: string = '...'): string {
  if (!str) return ''

  if (str.length <= start + end) return str

  const prefix = str.slice(0, start)
  const suffix = str.slice(-end)

  return `${prefix}${symbol}${suffix}`
}

export function textEllipsis(text: string, length: number) {
  if (text && text.length > length) {
    return `${text.slice(0, length)}...`
  }
  return text
}

export function likeBTC(chainName: string) {
  return ['BTC', 'Dogecoin', 'Litecoin', 'BitcoinCash', 'Dash'].includes(chainName)
}

export function likeETH(chainName: string) {
  return ['ETH', 'BSC', 'KCC', 'Polygon'].includes(chainName)
}

export function openUrl(url: string) {
  // #ifdef H5
  window.open(url, '_blank')
  // #endif

  // #ifdef APP
  const toast = useWotToast()
  plus.runtime.openURL(url, error => {
    toast.show({ iconName: 'error', msg: `${error}` })
  })
  // #endif
}

export function formateShortDate(date: string | number) {
  const time = dayjs(Number(date))
  const now = dayjs()
  if (time.isBefore(now.subtract(1, 'year'))) {
    return time.format('YYYY/MM/DD')
  } else {
    return time.format('MM/DD HH:mm')
  }
}

export function formatTime(time: string) {
  if (time.startsWith('mock-')) return '--'
  return time.replace(/(\D+)(\d+)/g, (match, p1, p2) => {
    const unit = $t(`time.${p1}`)
    return `${p2}${unit}`
  })
}

const fontMap = new Map<Font, Option>(rules)

export function echartsFont(font: Font) {
  const result = fontMap.get(font)
  if (result) {
    return {
      fontWeight: Number.parseInt(result['font-weight']),
      fontFamily: 'Outfit, HarmonyOS Sans SC',
      fontSize: Number.parseInt(result['font-size']),
      lineHeight: Number.parseInt(result['line-height'])
    }
  } else {
    return {
      fontFamily: 'Outfit, HarmonyOS Sans SC'
    }
  }
}

export function encryptPassword(pwd: string, key: string) {
  return CryptoJS.AES.encrypt(pwd, CryptoJS.enc.Utf8.parse(key), {
    mode: CryptoJS.mode.ECB,
    padding: CryptoJS.pad.Pkcs7
  }).toString()
}

export function decryptPassword(encrypted: string, key: string) {
  const bytes = CryptoJS.AES.decrypt(encrypted, CryptoJS.enc.Utf8.parse(key), {
    mode: CryptoJS.mode.ECB,
    padding: CryptoJS.pad.Pkcs7
  })
  return bytes.toString(CryptoJS.enc.Utf8)
}

export function getSecretKey() {
  const part1 = 'vAlu3$'
  const part2 = 'can9Xy'
  const part3 = 'Z!Qw'
  return part1 + part2 + part3
}

type TimeUnit = 'Y' | 'D' | 'H' | 'm'

const unitMap = new Map<TimeUnit, number>([
  ['Y', 365 * 24 * 60 * 60 * 1000],
  ['D', 24 * 60 * 60 * 1000],
  ['H', 60 * 60 * 1000],
  ['m', 60 * 1000]
])

export function filterTimeRanges<T extends string>(timeList: Array<T>, target?: T, targetBefore?: boolean): Array<T> {
  const list = timeList.map(value => {
    const unit = value[0] as TimeUnit
    if (!unitMap.has(unit)) return null
    const amount = Number(value.slice(1))
    const ms = unitMap.get(unit)! * amount
    return { value, ms }
  }).filter(Boolean) as Array<{ value: T, ms: number }>

  // 接口 /trade/getTradePageTime 返回的数据为倒叙，确保顺序不会改变
  list.sort((a, b) => b.ms - a.ms)

  const index = list.findIndex(item => item.value === target)
  if (!~index) return timeList

  const sliceList = targetBefore ? list.slice(0, index + 1) : list.slice(index)
  return sliceList.map(item => item.value)
}

// mobile
export function getAppVersion(): Promise<string> {
  // #ifdef APP
  if (typeof plus !== 'undefined') {
    return new Promise(resolve => {
      plus.runtime.getProperty(plus.runtime.appid!, info => {
        resolve(info.version || '--')
      })
    })
  }
  // #endif

  // #ifdef H5
  return Promise.resolve(__APP_VERSION__)
  // #endif
}

export function formatThousandth(value: string | number): string {
  if (!value && value !== 0) return ''

  const numStr = value.toString().replace(/,/g, '')
  if (!/^-?\d*(?:\.\d*)?$/.test(numStr)) return ''

  const isNegative = numStr.startsWith('-')
  const absoluteNumStr = isNegative ? numStr.slice(1) : numStr
  const parts = absoluteNumStr.split('.')
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',')

  return isNegative ? `-${parts.join('.')}` : parts.join('.')
}

export { clearDeviceFingerprintCache, getDeviceFingerprint } from './deviceFingerprint'
export type { DeviceFingerprint } from './deviceFingerprint'

export function getCurrentPath() {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  return currentPage.route || ''
}
