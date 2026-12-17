import type { AppInfo, LocaleType, ThemeType } from '@valulu/enums'
import type { NeededInfo } from '../types'
import type { AppMessagePayload } from './listener'
import { StorageKeyType, ThemeType as ThemeTypeEnum } from '@valulu/enums'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { VLocalStorage } from '@/utils/storage'
import { markCommunityEntryPath } from './navigateBackInApp'

function normalizeNeededInfo(data: AppMessagePayload): NeededInfo | null {
  const source = (data.neededInfo ?? data) as Record<string, unknown>

  if (
    !source.account_token
    && !source.refresh_token
    && !source.theme
    && !source.locale
    && !source.appInfo
  ) {
    return null
  }

  return {
    account_token: String(source.account_token ?? ''),
    refresh_token: String(source.refresh_token ?? ''),
    theme: source.theme as ThemeType,
    locale: source.locale as LocaleType,
    appInfo: source.appInfo as AppInfo
  }
}

function applyAppShellMeta(info: NeededInfo) {
  const appStore = useAppStore()

  VLocalStorage.set(StorageKeyType.THEME, info.theme)
  VLocalStorage.set(StorageKeyType.LOCALE, info.locale)

  appStore.setLocale(info.locale)

  const shouldDark = info.theme === ThemeTypeEnum.DARK
  if (Boolean(appStore.isDark) !== shouldDark) {
    appStore.toggleDark()
  }

  appStore.setRunInApp(true)
  appStore.setAppInfo(info.appInfo)
  markCommunityEntryPath()
}

export async function handleCommunityInitInfo(payload: AppMessagePayload) {
  const info = normalizeNeededInfo(payload)
  console.log('handleCommunityInitInfo', info)
  if (!info) return

  const userStore = useUserStore()
  applyAppShellMeta(info)

  // App 未登录或已清空凭证时，勿携带 WebView 残留 token 去拉账号信息
  if (!info.account_token) {
    userStore.clearLoginInfo()
    return
  }

  VLocalStorage.set(StorageKeyType.ACCOUNT_TOKEN, info.account_token)
  VLocalStorage.set(StorageKeyType.REFRESH_TOKEN, info.refresh_token)

  try {
    await userStore.localLogin({
      account_token: info.account_token,
      refresh_token: info.refresh_token
    })
  } catch (error) {
    // 注入 token 已失效时静默清会话，避免打到 PC 下线流程
    console.error('handleCommunityInitInfo localLogin failed', error)
    userStore.clearLoginInfo()
  }
}

/** 仅清会话，勿走 logout（会 router.push('/') 跳出嵌入页） */
export function handleCommunityClearInfo() {
  console.log('clear webinfo and logout')
  useUserStore().clearLoginInfo()
}
