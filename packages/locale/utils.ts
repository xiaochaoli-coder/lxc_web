interface Lang { [key: string]: string | Lang }

/**
 * 越靠上优先级越高
 */
const lang: Lang = {
  en: {
    US: 'en-US'
  },
  zh: {
    TW: 'zh-TW',
    CN: 'zh-CN'
  },
  vi: {
    VN: 'vi-VN'
  }
} as const

/**
 * 文字代码转地区代码
 */
const scriptMap = new Map<string, string>()
scriptMap.set('Hans', 'CN')
scriptMap.set('Hant', 'TW')

function getShortBCP47(languageBCP47: string) {
  try {
    const list = languageBCP47.split('-')
    if (list.length > 2) {
      // 语言代码 书写代码 区域代码
      const [language, script, region] = list
      return `${language}-${region}`
    } else if (list.length > 1) {
      const [language, scriptOrRegion] = list
      if (scriptMap.has(scriptOrRegion)) {
        return `${language}-${scriptMap.get(scriptOrRegion)!}`
      } else {
        return `${language}-${scriptOrRegion}`
      }
    } else {
      return languageBCP47
    }
  } catch (err) {
    return 'en-US'
  }
}

function getLangCode(shortBCP47: string): string {
  const list = shortBCP47.split('-')
  const loop = (key: string, langObj: Lang) => {
    const result = langObj[key]
    if (typeof langObj[key] === 'object') {
      return loop(list.shift()!, result as Lang)
    } else if (typeof langObj[key] === 'string') {
      return result
    } else {
      return loop(Object.keys(langObj)[0], langObj)
    }
  }
  return loop(list.shift()!, lang) as string
}

export function getLocale(languageBCP47: string = 'en-US') {
  const shortBCP47 = getShortBCP47(languageBCP47)
  return getLangCode(shortBCP47)
}
