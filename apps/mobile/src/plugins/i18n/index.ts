import type { App } from 'vue'
import { LocaleType, StorageKeyType } from '@valulu/enums'
import locales from '@valulu/locale'
import { getLocale } from '@valulu/locale/utils'
import { createI18n } from 'vue-i18n'
import { VUniStorage } from '@/utils/storage'

export const i18n = createI18n({
  legacy: false,
  globalInjection: true,
  warnHtmlMessage: false,
  locale: VUniStorage.get(StorageKeyType.LOCALE) || getLocale(uni.getSystemInfoSync().language),
  fallbackLocale: LocaleType.EN_US,
  messages: locales
})

export default function (app: App) {
  app.use(i18n)
}
