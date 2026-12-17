import { StorageKeyType, ThemeType } from '@valulu/enums'
import { useAppStore } from '@/stores/app'
import { VUniStorage } from '@/utils/storage'

export function useInitTheme() {
  const appStore = useAppStore()

  const initTheme = VUniStorage.get(StorageKeyType.THEME)

  // #ifdef H5
  const darkThemeMq = window.matchMedia('(prefers-color-scheme: dark)')

  if ([ThemeType.AUTO, null].includes(initTheme)) {
    appStore.toggleDark(darkThemeMq.matches)
  } else {
    appStore.toggleDark(initTheme === ThemeType.DARK)
  }

  function onDarkThemeMq(e: MediaQueryListEvent) {
    appStore.toggleDark(e.matches)
  }

  darkThemeMq.addEventListener('change', onDarkThemeMq)

  onUnmounted(() => {
    darkThemeMq.removeEventListener('change', onDarkThemeMq)
  })
  // #endif

  // #ifdef APP
  const { osTheme }: { osTheme: ThemeType.DARK | ThemeType.LIGHT } = uni.getDeviceInfo() as any

  if ([ThemeType.AUTO, null].includes(initTheme)) {
    appStore.toggleDark(osTheme === ThemeType.DARK)
  } else {
    appStore.toggleDark(initTheme === ThemeType.DARK)
  }

  function onThemeChange(res: UniApp.OnThemeChangeCallbackResult) {
    appStore.toggleDark(res.theme === ThemeType.DARK)
  }

  uni.onThemeChange(onThemeChange)

  onUnmounted(() => {
    uni.offThemeChange(onThemeChange)
  })
  // #endif
}
