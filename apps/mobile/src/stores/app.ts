import { setLocale as setBigNumberLocale } from '@valulu/bignumber'
import { theme } from '@valulu/color'
import { LocaleType, StorageKeyType, ThemeType } from '@valulu/enums'
import { getLocale } from '@valulu/locale/utils'
import { Locale as WotLocale } from '@wot-ui/ui'
import enUS from '@wot-ui/ui/locale/lang/en-US'
import zhCN from '@wot-ui/ui/locale/lang/zh-CN'
import zhTW from '@wot-ui/ui/locale/lang/zh-TW'
import { defineStore } from 'pinia'
import { useI18n } from 'vue-i18n'
import { platformInfo } from '@/utils/platform'
import { VUniStorage } from '@/utils/storage'

export const useAppStore = defineStore('app', () => {
  const communityEntryVisible = ref<boolean>(false)
  const { locale } = useI18n()

  watch(
    locale,
    value => {
      const newLocale = value as unknown as LocaleType
      VUniStorage.set(StorageKeyType.LOCALE, newLocale)
      setBigNumberLocale(newLocale)
      switch (newLocale) {
        case LocaleType.ZH_CN:
          WotLocale.use(LocaleType.ZH_CN, zhCN)
          break
        case LocaleType.ZH_TW:
          WotLocale.use(LocaleType.ZH_TW, zhTW)
          break
        case LocaleType.EN_US:
          WotLocale.use(LocaleType.EN_US, enUS)
          break
        default:
          WotLocale.use(LocaleType.EN_US, enUS)
      }
    },
    { immediate: true }
  )

  function setLocale(newLocale: LocaleType | string = LocaleType.EN_US) {
    if (newLocale in LocaleType) {
      locale.value = newLocale
    } else {
      locale.value = LocaleType.EN_US
    }
  }

  // 首次进入 App 默认语言在 apps/mobile/src/plugins/i18n/index.ts 设置
  if (VUniStorage.get(StorageKeyType.LOCALE) === null) {
    setLocale(getLocale(uni.getSystemInfoSync().language))
  }

  const isDark = ref(VUniStorage.get(StorageKeyType.THEME) === ThemeType.DARK)

  function toggleDark(value?: (boolean | undefined)) {
    if (value === void 0) {
      isDark.value = !isDark.value
    } else {
      isDark.value = value
    }
  }

  const semanticColor = computed(() => isDark.value ? { ...theme.dark } : { ...theme.light })

  watch(isDark, value => {
    VUniStorage.set(StorageKeyType.THEME, value ? ThemeType.DARK : ThemeType.LIGHT)

    // #ifdef H5
    if (value) {
      document.documentElement.setAttribute('v-theme', ThemeType.DARK)
    } else {
      document.documentElement.setAttribute('v-theme', ThemeType.LIGHT)
    }
    // #endif

    if (platformInfo.isAndroid) {
      setTimeout(() => {
        plus.navigator.setStatusBarStyle(value ? ThemeType.LIGHT : ThemeType.DARK)
        const color = plus.android.newObject('android.graphics.Color')
        const ac = plus.android.runtimeMainActivity()
        const c2int = plus.android.invoke(color, 'parseColor', semanticColor.value.bg['000'])
        const win = plus.android.invoke(ac, 'getWindow')
        plus.android.invoke(win, 'setNavigationBarColor', c2int)
      }, 0)
    }
  }, { immediate: true })

  const key = ref(Date.now())

  function reload() {
    key.value = Date.now()
  }

  function setCommunityEntryVisible(visible: boolean) {
    communityEntryVisible.value = visible
  }

  return {
    locale: locale as unknown as LocaleType,
    setLocale,
    isDark,
    toggleDark,
    semanticColor: semanticColor as unknown as typeof semanticColor.value,
    key,
    reload,
    communityEntryVisible,
    setCommunityEntryVisible
  }
})
