import type { AppInfo, LocaleType } from '@valulu/enums'
import { api_getIpFeatures } from '@valulu/api/ip'
import { setLocale as setBigNumberLocale } from '@valulu/bignumber'
import { theme } from '@valulu/color'
import { StorageKeyType, ThemeType } from '@valulu/enums'
import { useDark, useToggle } from '@vueuse/core'
import { defineStore } from 'pinia'
import { i18n } from '@/plugins/i18n'
import { store } from '@/plugins/pinia'
import { VLocalStorage } from '@/utils/storage'

export const useAppStore = defineStore('app', () => {
  const locale = i18n.global.locale

  const isRunInApp = ref<boolean>(false)
  const ipFeaturesLoaded = ref(false)
  const clientIp = ref('')
  const countryCode = ref<string | null>(null)
  const ipFeatureForbiddenMap = ref(new Map<string, boolean>())
  const appInfo = ref<AppInfo | null>(null)

  watch(
    locale,
    value => {
      const newLocale = value as unknown as LocaleType
      VLocalStorage.set(StorageKeyType.LOCALE, newLocale)
      setBigNumberLocale(newLocale)
    },
    { immediate: true }
  )

  function setLocale(newLocale: LocaleType) {
    locale.value = newLocale
  }

  function setRunInApp(flag: boolean) {
    isRunInApp.value = flag
  }

  function setAppInfo(info: AppInfo) {
    appInfo.value = info
  }

  const isDark = useDark({
    selector: 'html',
    valueDark: ThemeType.DARK,
    valueLight: ThemeType.LIGHT,
    onChanged(isDark) {
      if (isDark) {
        document.documentElement.setAttribute('theme-mode', ThemeType.DARK)
        document.documentElement.setAttribute('v-theme', ThemeType.DARK)
      } else {
        document.documentElement.removeAttribute('theme-mode')
        document.documentElement.setAttribute('v-theme', ThemeType.LIGHT)
      }
    }
  })

  const toggleDark = useToggle(isDark)

  const semanticColor = computed(() => (isDark.value ? theme.dark : theme.light))

  const key = ref(Date.now())

  function reload() {
    key.value = Date.now()
  }

  function isIpFeatureForbidden(featureCode: string) {
    // return true
    return ipFeatureForbiddenMap.value.get(featureCode) === true
  }

  function clearIpFeatures() {
    ipFeaturesLoaded.value = false
    clientIp.value = ''
    countryCode.value = null
    ipFeatureForbiddenMap.value = new Map()
  }

  async function fetchIpFeatures() {
    try {
      const data = await api_getIpFeatures()
      clientIp.value = data.clientIp
      countryCode.value = data.countryCode
      ipFeatureForbiddenMap.value = new Map(
        data.features.map(item => [item.featureCode, item.forbidden])
      )
    } catch (error) {
      console.error('[appStore] fetchIpFeatures failed:', error)
      clearIpFeatures()
    } finally {
      ipFeaturesLoaded.value = true
    }
  }

  return {
    locale: locale as unknown as LocaleType,
    setLocale,
    isRunInApp,
    setRunInApp,
    appInfo,
    setAppInfo,
    isDark,
    toggleDark,
    semanticColor,
    key,
    reload,
    ipFeaturesLoaded,
    clientIp,
    countryCode,
    ipFeatureForbiddenMap,
    isIpFeatureForbidden,
    fetchIpFeatures,
    clearIpFeatures
  }
})

// 手动提供给 useStore() 函数 pinia 实例
// https://pinia.vuejs.org/zh/core-concepts/outside-component-usage.html#using-a-store-outside-of-a-component
export function useAppStoreHook() {
  return useAppStore(store)
}
