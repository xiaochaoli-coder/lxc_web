import { StorageKeyType, ThemeType } from '@valulu/enums'
import { useAppStore } from '@/stores/app'
import { VLocalStorage } from '@/utils/storage'

export function useInitTheme() {
  const appStore = useAppStore()

  const initTheme = VLocalStorage.get(StorageKeyType.THEME)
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
}
