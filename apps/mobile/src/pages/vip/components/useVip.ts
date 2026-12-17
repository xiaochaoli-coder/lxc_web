import type { VipProduct } from '@valulu/api/order'
import type { Ref } from 'vue'
import { DurationType, PermissionType } from '@valulu/enums'
import { computed } from 'vue'
import { $t } from '@/utils'

// 等级名称
export function getLevelName(permissionType: PermissionType | undefined): string {
  switch (permissionType) {
    case PermissionType.FREE:
      return $t('vip.freeVersion')
    case PermissionType.BASIC:
      return $t('vip.basicMember')
    case PermissionType.PRO:
      return $t('vip.proMember')
  }
  return ''
}

// 图标
export function getIcon(durationType: DurationType | undefined): 'Star2' | 'Stars3' | 'MultipleStars' {
  const icons: Record<DurationType, 'Star2' | 'Stars3' | 'MultipleStars'> = {
    [DurationType.MONTH]: 'Star2',
    [DurationType.QUARTER]: 'Stars3',
    [DurationType.YEAR]: 'MultipleStars'
  }
  return icons[durationType || 1]
}

// 折扣信息
export function getDiscount(discountType: number, discountValue: string): string | null {
  return getDiscountText(discountType, discountValue)
}

// 是否显示原价
export function getShowOriginalPrice(price: string | number, payPrice: string | number): boolean {
  return Number(price) > Number(payPrice)
}

// 时长单位
export function getUnit(durationType: DurationType | undefined): string | undefined {
  switch (durationType) {
    case DurationType.MONTH:
      return $t('vip.unitMonth')
    case DurationType.QUARTER:
      return $t('vip.unitQuarter')
    case DurationType.YEAR:
      return $t('vip.unitYear')
  }
}

// 平均每天价格
export function getAveragePrice(payPrice: string | number, duration: number): string | null {
  if (Number(payPrice) === 0 || duration === 0) return null
  const pricePerDay = Number(payPrice) / duration
  return `≈$${pricePerDay.toFixed(2)}/${$t('vip.unitDay')}`
}

// 名称
export function getName(durationType: DurationType | undefined): string {
  switch (durationType) {
    case DurationType.MONTH:
      return $t('vip.monthlyMembership')
    case DurationType.QUARTER:
      return $t('vip.quarterlyMembership')
    case DurationType.YEAR:
      return $t('vip.yearlyMembership')
  }
  return ''
}

// 描述
export function getDescription(permissionType: PermissionType | undefined): string {
  switch (permissionType) {
    case PermissionType.FREE:
      return $t('vip.targetAudienceBeginner')
    case PermissionType.BASIC:
      return $t('vip.targetAudiencePro')
    case PermissionType.PRO:
      return $t('vip.targetAudienceProPlus')
  }
  return ''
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

/**
 * @param product VIP 产品响应式引用
 * @returns 包含所有 VIP 产品信息的响应式对象
 */
export function useVip(product: Ref<VipProduct | undefined>) {
  return {
    levelName: computed(() => getLevelName(product.value?.permissionType)),
    icon: computed(() => getIcon(product.value?.durationType)),
    discount: computed(() => getDiscount(product.value?.discountType || 0, product.value?.discountValue || '0')),
    showOriginalPrice: computed(() => getShowOriginalPrice(product.value?.price || 0, product.value?.payPrice || 0)),
    unit: computed(() => getUnit(product.value?.durationType)),
    averagePrice: computed(() => getAveragePrice(product.value?.payPrice || 0, product.value?.duration || 0)),
    name: computed(() => getName(product.value?.durationType)),
    description: computed(() => getDescription(product.value?.permissionType))
  }
}
