import { $t } from '@/utils'

// 会员等级类型
export type VipLevel = 'Basic' | 'Pro'

// 会员时长类型：1=月, 2=季度, 3=年
export type MemberTimeType = 1 | 2 | 3

/**
 * VIP 卡片数据接口 - 简化版
 * 只包含业务必需字段，UI 相关配置由组件内部计算
 */
export interface VipCardData {
  id: string
  level: VipLevel
  productType: MemberTimeType
  price: number // 实付价
  originalPrice: number // 原价
  duration: number // 天数
  discountType: number // 0-折扣百分比, 1-直降金额
  discountValue: string
  promotionsId: string
}

/**
 * 获取会员等级显示名称
 */
export function getLevelName(level: VipLevel): string {
  return level === 'Basic' ? $t('vip.basicMember') : $t('vip.proMember')
}

/**
 * 获取时长类型显示名称
 */
export function getProductTypeName(productType: number): string {
  const names: Record<number, () => string> = {
    1: () => $t('vip.monthly'),
    2: () => $t('vip.quarterly'),
    3: () => $t('vip.yearly')
  }
  return names[productType]?.() || ''
}

/**
 * 获取时长单位
 */
export function getProductTypeUnit(productType: number): string {
  const units: Record<number, () => string> = {
    1: () => `${$t('vip.unitMonth')}`,
    2: () => `${$t('vip.unitQuarter')}`,
    3: () => `${$t('vip.unitYear')}`
  }
  return units[productType]?.() || ''
}

/**
 * 获取等级描述文案
 */
export function getLevelDescription(level: VipLevel): string {
  return level === 'Pro' ? $t('vip.targetAudiencePro') : $t('vip.targetAudienceProPlus')
}

/**
 * 计算折扣展示文本
 * @param discountType 0-折扣百分比, 1-直降金额
 * @param discountValue 折扣值
 */
export function getDiscountText(discountType: number, discountValue: string): string | null {
  const value = Number(discountValue)
  if (!value || value === 0) return null

  if (discountType === 0) {
    const percent = ((1 - value) * 100).toFixed(2).replace(/\.?0+$/, '')
    return `${percent}% OFF`
  } else {
    // 直降金额：显示为 -XX
    return `-${value}`
  }
}
