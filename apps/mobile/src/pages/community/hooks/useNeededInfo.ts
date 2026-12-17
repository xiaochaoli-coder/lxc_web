import type { NeededInfo } from '../types'
import { StorageKeyType, ThemeType } from '@valulu/enums'
import { useAppStore } from '@/stores/app'
import { VUniStorage } from '@/utils/storage'

export function useNeededInfo() {
  const appStore = useAppStore()

  function getNeededInfo(): NeededInfo {
    const { windowWidth, windowHeight, safeAreaInsets } = uni.getWindowInfo()

    return {
      account_token: VUniStorage.get(StorageKeyType.ACCOUNT_TOKEN) ?? '',
      refresh_token: VUniStorage.get(StorageKeyType.REFRESH_TOKEN) ?? '',
      theme: appStore.isDark ? ThemeType.DARK : ThemeType.LIGHT,
      locale: appStore.locale,
      appInfo: {
        width: windowWidth,
        height: windowHeight,
        safeAreaInsets: {
          top: safeAreaInsets.top,
          bottom: safeAreaInsets.bottom,
          left: safeAreaInsets.left,
          right: safeAreaInsets.right
        }
      }
    }
  }

  return {
    getNeededInfo
  }
}
