import type { AiMarketDataPayload } from '@/types/aiMarketWs'
import { LocaleType } from '@valulu/enums'

const LOCALE_ORDER = [
  LocaleType.ZH_CN,
  LocaleType.ZH_TW,
  LocaleType.EN_US,
  LocaleType.VI_VN
] as const

const LEGACY_FINAL_RESULT_KEYS: Record<LocaleType, string[]> = {
  [LocaleType.ZH_CN]: ['chinese', 'zhCN', 'zh_cn'],
  [LocaleType.ZH_TW]: ['traditionalChinese', 'zhTW', 'zh_tw'],
  [LocaleType.EN_US]: ['english', 'enUS', 'en_us'],
  [LocaleType.VI_VN]: ['vietnamese', 'viVN', 'vi_vn']
}

function emptyFinalResult(): AiMarketDataPayload['finalResult'] {
  return {
    [LocaleType.ZH_CN]: '',
    [LocaleType.ZH_TW]: '',
    [LocaleType.EN_US]: '',
    [LocaleType.VI_VN]: ''
  }
}

function pickString(record: Record<string, unknown>, keys: readonly string[]): string {
  for (const key of keys) {
    const value = record[key]
    if (typeof value === 'string')
      return value
  }
  return ''
}

export function normalizeAiMarketFinalResult(raw: unknown): AiMarketDataPayload['finalResult'] {
  if (!raw || typeof raw !== 'object')
    return emptyFinalResult()

  const record = raw as Record<string, unknown>
  const next = emptyFinalResult()
  for (const locale of LOCALE_ORDER) {
    const normalizedValue = record[locale]
    if (typeof normalizedValue === 'string') {
      next[locale] = normalizedValue
      continue
    }
    next[locale] = pickString(record, LEGACY_FINAL_RESULT_KEYS[locale])
  }
  return next
}

export function textForAiMarketFinalResult(
  finalResult: AiMarketDataPayload['finalResult'] | null | undefined,
  locale: string
): string {
  if (!finalResult)
    return ''

  const preferred = finalResult[locale as LocaleType]
  if (preferred?.trim())
    return preferred

  if (locale === LocaleType.ZH_TW && finalResult[LocaleType.ZH_CN]?.trim())
    return finalResult[LocaleType.ZH_CN]

  if (finalResult[LocaleType.EN_US]?.trim())
    return finalResult[LocaleType.EN_US]

  for (const key of LOCALE_ORDER) {
    const text = finalResult[key]
    if (text?.trim())
      return text
  }

  return ''
}
