import type { AppInfo, LocaleType, ThemeType } from '@valulu/enums'

/** 与 mobile community NeededInfo 保持一致 */
export interface NeededInfo {
  refresh_token: string
  account_token: string
  theme: ThemeType
  locale: LocaleType
  appInfo: AppInfo
}
