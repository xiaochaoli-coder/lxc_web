import type { AiMarketDataPayload } from '@/types/aiMarketWs'
import { LocaleType } from '@valulu/enums'

const LOCALE_ORDER = [
  LocaleType.ZH_CN,
  LocaleType.ZH_TW,
  LocaleType.EN_US,
  LocaleType.VI_VN
] as const

function emptyFinalResult(): AiMarketDataPayload['finalResult'] {
  return {
    [LocaleType.ZH_CN]: '',
    [LocaleType.ZH_TW]: '',
    [LocaleType.EN_US]: '',
    [LocaleType.VI_VN]: ''
  }
}

/**
 * 将接口 / WS 的 `finalResult` 提取为四语言 BCP 47 键（后端已规范返回）。
 */
export function normalizeAiMarketFinalResult(raw: unknown): AiMarketDataPayload['finalResult'] {
  if (!raw || typeof raw !== 'object')
    return emptyFinalResult()

  const record = raw as Record<string, unknown>
  const next = emptyFinalResult()
  for (const key of LOCALE_ORDER) {
    const value = record[key]
    if (typeof value === 'string')
      next[key] = value
  }
  return next
}

/** 按当前界面语言取 Markdown 文案（简繁与多语言回退） */
export function markdownForAiMarketFinalResult(
  fr: AiMarketDataPayload['finalResult'] | null | undefined,
  locale: string
): string {
  if (!fr)
    return ''

  const preferred = fr[locale as LocaleType]
  if (preferred?.trim())
    return preferred

  if (locale === LocaleType.ZH_TW && fr[LocaleType.ZH_CN]?.trim())
    return fr[LocaleType.ZH_CN]

  if (fr[LocaleType.EN_US]?.trim())
    return fr[LocaleType.EN_US]

  for (const key of LOCALE_ORDER) {
    const text = fr[key]
    if (text?.trim())
      return text
  }

  return ''
}
