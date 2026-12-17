import type { OpenApiProduct } from '@valulu/api/openApi'
import type { ValueClawCreditProduct, VipProduct } from '@valulu/api/order'
import type { Ref } from 'vue'
import { DurationType, PermissionType } from '@valulu/enums'
import { computed } from 'vue'
import { $b, $t } from '@/utils'

// 等级名称
export function getLevelName(permissionType: PermissionType | undefined): string {
  switch (permissionType) {
    case PermissionType.FREE:
      return $t('vip.freeVersion')
    case PermissionType.BASIC:
      return 'VIP'
    case PermissionType.PRO:
      return 'SVIP'
  }
  return ''
}

// 图标
export function getIcon(durationType: DurationType | undefined): 'Star2' | 'Stars3' | 'MultipleStars' {
  const icons: Record<DurationType, 'Star2' | 'Stars3' | 'MultipleStars'> = {
    [DurationType.DAY]: 'Star2',
    [DurationType.MONTH]: 'Star2',
    [DurationType.QUARTER]: 'Stars3',
    [DurationType.YEAR]: 'MultipleStars'
  }
  return icons[durationType || 1]
}

// 折扣信息
export function getDiscount(payPrice: string, price: string): string {
  return getDiscountText(payPrice, price)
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
export function getDescription(permissionType: PermissionType | undefined): string[] {
  switch (permissionType) {
    case PermissionType.FREE:
      return [$t('vip.targetAudienceBeginner'), $t('vip.rightsAudienceBeginner')]
    case PermissionType.BASIC:
      return [$t('vip.targetAudiencePro'), $t('vip.rightsAudiencePro')]
    case PermissionType.PRO:
      return [$t('vip.targetAudienceProPlus'), $t('vip.rightsAudienceProPlus')]
  }
  return ['']
}

/**
 * 计算折扣展示文本
 * @param payPrice
 * @param price
 */
export function getDiscountText(payPrice: string, price: string): string {
  const bigNumberPayPrice = $b(payPrice)
  const bigNumberPrice = $b(price)
  if (bigNumberPrice.isZero()) return ''
  const percent = bigNumberPrice
    .minus(bigNumberPayPrice)
    .dividedBy(bigNumberPrice)
    .multipliedBy(100)
    .toNumber()
  return `${Math.floor(percent)}%`
}

/**
 * @param product VIP 产品响应式引用
 * @returns 包含所有 VIP 产品信息的响应式对象
 */
export function useVip(product: Ref<VipProduct | OpenApiProduct | ValueClawCreditProduct | undefined>) {
  return {
    levelName: computed(() => getLevelName(product.value?.permissionType)),
    icon: computed(() => getIcon(product.value?.durationType)),
    discount: computed(() => getDiscount(product.value?.payPrice.toString() || '0', product.value?.price.toString() || '0')),
    showOriginalPrice: computed(() => getShowOriginalPrice(product.value?.price || 0, product.value?.payPrice || 0)),
    unit: computed(() => getUnit(product.value?.durationType)),
    averagePrice: computed(() => getAveragePrice(product.value?.payPrice || 0, product.value?.duration || 0)),
    name: computed(() => getName(product.value?.durationType)),
    description: computed(() => getDescription(product.value?.permissionType))
  }
}
