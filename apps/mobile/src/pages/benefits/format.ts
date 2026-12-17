import { LocaleType } from '@valulu/enums'
import { $b } from '@/utils'

export function formatVolume(value: number) {
  return $b(value).toFormat(0)
}

/** 进度条节点刻度：1000→1K，1000000→1M（百万），不带千分位逗号 */
export function formatProgressTick(value: number) {
  const amount = Number(value) || 0
  if (amount >= 1_000_000) {
    const m = $b(amount).div(1_000_000)
    const text = m.mod(1).eq(0) ? m.integerValue().toFixed(0) : m.toFixed(1)
    return `${text}M`
  }
  if (amount >= 1000) {
    const k = $b(amount).div(1000)
    const text = k.mod(1).eq(0) ? k.integerValue().toFixed(0) : k.toFixed(1)
    return `${text}K`
  }
  return $b(amount).integerValue().toFixed(0)
}

/** 阈值展示：中文整万用「N万/萬」，否则千分位 */
export function formatWanLabel(value: number, locale: LocaleType) {
  if (value >= 10000 && value % 10000 === 0) {
    const amount = $b(value).div(10000).toFormat(0)
    if (locale === LocaleType.ZH_CN)
      return `${amount}万`
    if (locale === LocaleType.ZH_TW)
      return `${amount}萬`
  }
  return formatVolume(value)
}

/** 累计交易量展示：中文用万（可带一位小数），否则千分位 */
export function formatCompactVolume(value: number, locale: LocaleType) {
  if (value >= 10000 && (locale === LocaleType.ZH_CN || locale === LocaleType.ZH_TW)) {
    const wan = $b(value).div(10000)
    const amount = value % 10000 === 0 ? wan.toFormat(0) : wan.toFormat(1)
    return locale === LocaleType.ZH_TW ? `${amount}萬` : `${amount}万`
  }
  return formatVolume(value)
}
