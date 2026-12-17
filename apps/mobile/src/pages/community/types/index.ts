import type { AppInfo, LocaleType, ThemeType } from '@valulu/enums'

export interface NeededInfo {
  refresh_token: string
  account_token: string
  theme: ThemeType
  locale: LocaleType
  appInfo: AppInfo
}
