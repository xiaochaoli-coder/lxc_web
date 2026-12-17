import type { VipRecentPurchaseItem } from '@valulu/api/order'
import { LocaleType } from '@valulu/enums'

/** 与 packages/alertTemplate/types title/content 同构：按语种维护一句模板，便于并排对比 */
export type VipPurchaseTickerLineTemplate = {
  [key in LocaleType]: string
}

const LINE_TEMPLATE: VipPurchaseTickerLineTemplate = {
  [LocaleType.ZH_CN]: '{userAccount}已成功订阅{duration}{permission}',
  [LocaleType.ZH_TW]: '{userAccount}已成功訂閱{duration}{permission}',
  [LocaleType.EN_US]: '{userAccount} successfully subscribed to {duration} {permission}',
  [LocaleType.VI_VN]: '{userAccount} đã đăng ký thành công {duration} {permission}'
}

const DURATION_LABEL: Record<LocaleType, Record<1 | 2 | 3, string>> = {
  [LocaleType.ZH_CN]: {
    1: '月度',
    2: '季度',
    3: '年度'
  },
  [LocaleType.ZH_TW]: {
    1: '月度',
    2: '季度',
    3: '年度'
  },
  [LocaleType.EN_US]: {
    1: 'Monthly',
    2: 'Quarterly',
    3: 'Yearly'
  },
  [LocaleType.VI_VN]: {
    1: 'tháng',
    2: 'quý',
    3: 'năm'
  }
}

const PERMISSION_LABEL: Record<LocaleType, Record<1 | 2, string>> = {
  [LocaleType.ZH_CN]: {
    1: '普通会员',
    2: 'Pro会员'
  },
  [LocaleType.ZH_TW]: {
    1: '普通會員',
    2: 'Pro會員'
  },
  [LocaleType.EN_US]: {
    1: 'Basic',
    2: 'Pro'
  },
  [LocaleType.VI_VN]: {
    1: 'Thành viên thường',
    2: 'Pro'
  }
}

function resolveLocaleKey(locale: string): LocaleType {
  if (Object.values(LocaleType).includes(locale as LocaleType))
    return locale as LocaleType
  return LocaleType.ZH_CN
}

function asDurationTier(n: number): 1 | 2 | 3 {
  if (n === 2) return 2
  if (n === 3) return 3
  return 1
}

export function durationLabelForRecentPurchase(locale: string, durationType: number): string {
  const key = resolveLocaleKey(locale)
  const map = DURATION_LABEL[key]
  return map[asDurationTier(durationType)]
}

export function permissionLabelForRecentPurchase(locale: string, permissionType: number): string {
  const key = resolveLocaleKey(locale)
  const map = PERMISSION_LABEL[key]
  const k = permissionType === 2 ? 2 : 1
  return map[k] ?? map[1]
}

/**
 * 「{用户账号}已成功订阅{时长类型}{权限类型}」类一句展示，占位符运行时替换。
 */
export function formatVipPurchaseTickerLine(item: VipRecentPurchaseItem, locale: string): string {
  const key = resolveLocaleKey(locale)
  const template = LINE_TEMPLATE[key]
  const durationText = durationLabelForRecentPurchase(locale, item.durationType)
  const permissionText = permissionLabelForRecentPurchase(locale, item.permissionType)
  return template
    .replace(/\{userAccount\}/g, item.userAccount)
    .replace(/\{duration\}/g, durationText)
    .replace(/\{permission\}/g, permissionText)
}
