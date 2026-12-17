import type { App } from 'vue'
import { LocaleType, StorageKeyType } from '@valulu/enums'
import locales from '@valulu/locale'
import { getLocale } from '@valulu/locale/utils'
import { createI18n } from 'vue-i18n'
import { useAppStore } from '@/stores/app'
import { VLocalStorage } from '@/utils/storage'

export const i18n = createI18n({
  legacy: false,
  globalInjection: true,
  warnHtmlMessage: false,
  locale: VLocalStorage.get(StorageKeyType.LOCALE) || getLocale(navigator.language),
  fallbackLocale: LocaleType.EN_US,
  messages: locales
})

export function translateRouteTitle(title: any) {
  const hasKey = i18n.global.te(`route.${title}`)
  if (hasKey) {
    return i18n.global.t(`route.${title}`)
  }
  return title
}

export function getI18nByBackend(json?: string): string {
  if (!json || !json.trim()) return ''

  let data: Record<string, any>
  try {
    data = JSON.parse(json)
  } catch {
    return json
  }

  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    return json
  }

  const appStore = useAppStore()
  const { locale } = appStore

  const i18nText = data[locale]

  if (i18nText !== undefined && i18nText !== null) {
    return String(i18nText)
  }

  return json
}

export default function (app: App) {
  app.use(i18n)
}
