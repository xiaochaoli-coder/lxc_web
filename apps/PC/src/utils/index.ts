import type { Font, Option } from '@/components/Skeleton/types.ts'

import bignumber from '@valulu/bignumber'
import { LocaleType, MemberTimeType } from '@valulu/enums'
import rules from '@valulu/unocss-preset/rules.ts'
import { useClipboard } from '@vueuse/core'
import CryptoJS from 'crypto-js'
import dayjs from 'dayjs'
import { MessagePlugin } from 'tdesign-vue-next'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { i18n } from '@/plugins/i18n'
import { router } from '@/plugins/router'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'

export const $t = i18n.global.t

export const $b = bignumber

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

export interface CarouselImageItem {
  url: string
  sort: number
}

export type CarouselImagesMap = Record<string, CarouselImageItem[] | null> | null

const CAROUSEL_IMAGES_COMMON_KEY = 'common'

function normalizeCarouselImages(items: CarouselImageItem[] | null | undefined): CarouselImageItem[] {
  if (!items?.length) return []
  return items
    .filter(item => item?.url)
    .sort((left, right) => left.sort - right.sort)
}

function parseI18nCarouselImagesFromMap(
  carouselImagesMap: Record<string, CarouselImageItem[] | null>,
  targetLocale?: LocaleType
): CarouselImageItem[] {
  if (CAROUSEL_IMAGES_COMMON_KEY in carouselImagesMap) {
    return normalizeCarouselImages(carouselImagesMap[CAROUSEL_IMAGES_COMMON_KEY])
  }

  const { locale } = useAppStore()
  const localeKey = targetLocale || locale
  const result = normalizeCarouselImages(carouselImagesMap[localeKey])

  if (result.length || localeKey === LocaleType.EN_US) return result
  return parseI18nCarouselImagesFromMap(carouselImagesMap, LocaleType.EN_US)
}

export function parseI18nCarouselImages(
  carouselImages: CarouselImagesMap | string | null | undefined,
  targetLocale?: LocaleType
): CarouselImageItem[] {
  if (!carouselImages) return []

  if (typeof carouselImages === 'string') {
    try {
      return parseI18nCarouselImages(JSON.parse(carouselImages), targetLocale)
    } catch {
      return []
    }
  }

  if (!Object.keys(carouselImages).length) return []

  return parseI18nCarouselImagesFromMap(carouselImages, targetLocale)
}

export function copyText(source: string, copyMessage?: string) {
  const { copy } = useClipboard({ source, legacy: true })
  copy()
  MessagePlugin.success(copyMessage || $t('common.copySuccess'))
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
  window.open(url, '_blank')
}

export function openOpenApiDocUrl(url?: string) {
  const { locale } = useAppStore()
  openUrl(url ? `${import.meta.env.VITE_OPEN_API_DOC_URL}/${locale}/${url}` : `${import.meta.env.VITE_OPEN_API_DOC_URL}/${locale}`)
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

const TimeMap = new Map<string, string>()
TimeMap.set('H24', 'D1')
// TimeMap.set('D30', 'M1')

export function formatTime(time: string) {
  if (time.startsWith('mock-')) return '--'
  const showTime = TimeMap.has(time) ? TimeMap.get(time)! : time
  return showTime.replace(/(\D+)(\d+)/g, (match, p1, p2) => {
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
  const list = timeList
    .map(value => {
      const unit = value[0] as TimeUnit
      if (!unitMap.has(unit)) return null
      const amount = Number(value.slice(1))
      const ms = unitMap.get(unit)! * amount
      return { value, ms }
    })
    .filter(Boolean) as Array<{ value: T, ms: number }>

  // 接口 /trade/getTradePageTime 返回的数据为倒叙，确保顺序不会改变
  list.sort((a, b) => b.ms - a.ms)

  const index = list.findIndex(item => item.value === target)
  if (!~index) return timeList

  const sliceList = targetBefore ? list.slice(0, index + 1) : list.slice(index)
  return sliceList.map(item => item.value)
}

// PC
// blob转json
export async function blob2json(data: Blob): Promise<any> {
  try {
    const text = await data.text()
    return JSON.parse(text)
  } catch (err) {
    throw new Error(`Failed to parse blob as JSON: ${(err as Error).message}`)
  }
}

export function scrollToView(dom: HTMLElement, offset: number = 0) {
  const elementRect = dom.getBoundingClientRect()
  const absoluteElementTop = elementRect.top + window.pageYOffset
  window.scrollTo({
    top: absoluteElementTop - 64 + offset,
    behavior: 'smooth'
  })
}

export function getURLQuery(url: string): Record<string, string> {
  const result: any = {}
  const queryString = url.split('?')[1]
  if (queryString) {
    queryString.split('&').forEach(queryItem => {
      const [key, value] = queryItem.split('=')
      result[key] = value ? decodeURIComponent(value) : value
    })
  }
  return result
}

export function getMemberTypeText(type: number) {
  if (type === MemberTimeType.LIFELONG) {
    return $t('common.lifelong')
  }
  if (type === MemberTimeType.YEAR) {
    return $t('common.year')
  }
  if (type === MemberTimeType.MONTH) {
    return $t('common.month')
  }
  if (type === MemberTimeType.QUARTER) {
    return $t('common.quarter')
  }

  return ''
}

export function isFalsyExceptZero(value: any) {
  return value === null || value === undefined || value === '' || Number.isNaN(value) || value === false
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

export function checkLogin() {
  const userStore = useUserStore()
  if (userStore.isLogin) {
    return true
  } else {
    const doalog = ConfirmDialog({
      type: 'warning',
      title: $t('common.tips'),
      content: $t('common.loginRequired'),
      confirmBtn: $t('common.goToLogin'),
      cancelBtn: null,
      onConfirm: () => {
        router.push('/login')
        doalog?.destroy()
      }
    })
  }
  return false
}

export function convertEmptyStringsToUndefined(obj: any): any {
  if (typeof obj !== 'object' || obj === null) {
    return obj
  }

  if (Array.isArray(obj)) {
    return obj.map((item: any) => convertEmptyStringsToUndefined(item))
  }

  const result: any = {}
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      const value = obj[key]
      if (value === '') {
        result[key] = undefined
      } else if (typeof value === 'object') {
        result[key] = convertEmptyStringsToUndefined(value)
      } else {
        result[key] = value
      }
    }
  }
  return result
}

export function trimDecimalZero(num: string | number): string {
  if (typeof num !== 'string') num = String(num)

  num = num.replace(/(\.\d*?[1-9])0+$/, '$1')

  num = num.replace(/\.0+$/, '')

  return num
}

export { clearDeviceFingerprintCache, getDeviceFingerprint } from './deviceFingerprint'
export type { DeviceFingerprint } from './deviceFingerprint'
export { createUuid } from './uuid'

export function numberToChinese(n: number): string {
  const DIGITS = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九']
  const TENS = ['', '十', '二十', '三十', '四十', '五十', '六十', '七十', '八十', '九十']
  if (n <= 0) return ''
  if (n < 10) return DIGITS[n]
  if (n < 100) return TENS[Math.floor(n / 10)] + DIGITS[n % 10]
  if (n < 1000) {
    const hundred = Math.floor(n / 100)
    const rest = n % 100
    if (rest === 0) return `${DIGITS[hundred]}百`
    return `${DIGITS[hundred]}百${numberToChinese(rest)}`
  }
  return String(n)
}
