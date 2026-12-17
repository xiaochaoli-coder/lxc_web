import type {
  MallCustomConfigVo,
  MallModuleSwitchVo,
  MallProduct,
  MallProductVo,
  MallShopConfig
} from '@valulu/api/mall'
import {
  adaptMallProducts,
  buildMallShopConfig,
  MallModuleType,
  MallProductDisplayUnit,
  MallProductMemberType
} from '@valulu/api/mall'
import BigNumber from '@valulu/bignumber'
import { UserPermissionType } from '@valulu/enums'
import svipProductImage from '@/assets/images/points/SVIP.png'
import vipProductImage from '@/assets/images/points/VIP.png'
import { $b, $t } from '@/utils'

export interface ShopProductCardData {
  id: number
  productId: string
  moduleType: MallModuleType
  memberType: MallProductMemberType
  title: string
  description: string
  hours: number
  displayUnit: MallProductDisplayUnit
  points: number
  originalPoints: number | null
  stockLabel: string
  limitReached: boolean
}

export interface ShopExchangeDialogData {
  moduleType: MallModuleType
  memberType: MallProductMemberType
  productId?: number
  title: string
  exchangeHours: number
  displayUnit: MallProductDisplayUnit
  points: number
  hours?: number
}

export interface ShopSectionData {
  key: 'discount' | 'fixed'
  title: string
  subtitle: string
  countdownLabel: string
  enabled: boolean
  products: ShopProductCardData[]
  showCustomCard: boolean
}

export function normalizeMallProducts(response: MallProductVo[] | { list?: MallProductVo[] } | null | undefined) {
  return adaptMallProducts(response)
}

export function normalizeMallShopConfig(
  moduleSwitch: MallModuleSwitchVo | null | undefined,
  customConfig: MallCustomConfigVo | null | undefined
) {
  return buildMallShopConfig(moduleSwitch, customConfig)
}

export const MALL_CONFIG_PLACEHOLDER = '--'

export function formatMallConfigNumber(value: number | null | undefined) {
  if (value === null || value === undefined) return MALL_CONFIG_PLACEHOLDER
  return String(value)
}

export function createShopSections(
  products: MallProduct[],
  config: MallShopConfig | null
): Record<ShopSectionData['key'], ShopSectionData> {
  const fixedModuleEnabled = config?.fixedModuleEnabled === true
  const discountModuleEnabled = config?.discountModuleEnabled === true
  const customEnabled = config?.customEnabled === true

  const fixedProducts = fixedModuleEnabled
    ? products.filter(product => !product.isDiscount)
    : []
  const discountProducts = discountModuleEnabled
    ? products.filter(product => product.isDiscount)
    : []
  const hasActiveDiscount = discountProducts.length > 0

  return {
    discount: {
      key: 'discount',
      title: $t('points.shopTabDiscount'),
      subtitle: $t('points.shopSectionSubtitle'),
      countdownLabel: '',
      /** 模块开关 + 存在当前有效折扣商品（discountedPoints 非 null）才展示 Tab */
      enabled: discountModuleEnabled && hasActiveDiscount,
      products: discountProducts.map(mapMallProductToCard),
      showCustomCard: false
    },
    fixed: {
      key: 'fixed',
      title: $t('points.shopTabFixed'),
      subtitle: $t('points.shopSectionSubtitle'),
      countdownLabel: '',
      enabled: fixedModuleEnabled || customEnabled,
      products: fixedProducts.map(mapMallProductToCard),
      showCustomCard: customEnabled
    }
  }
}

export function getMemberTypeLabel(memberType: MallProductMemberType) {
  switch (memberType) {
    case MallProductMemberType.SVIP:
      return 'SVIP'
    case MallProductMemberType.VIP:
      return 'VIP'
    default:
      return $t('points.shopMember')
  }
}

export function getShopCustomProductTitle(memberType: MallProductMemberType) {
  return $t('points.shopCustomProductName', { member: getMemberTypeLabel(memberType) })
}

export function isInsufficientPoints(balance: number, points: number) {
  if (!points) return false
  return $b(balance).lt(points)
}

export function isDiscountLimitReached(product: MallProduct) {
  if (!product.limitEnabled || product.limitCount === null) return false
  return (product.usedCount ?? 0) >= product.limitCount
}

function getMallDisplayUnitI18nKey(displayUnit: MallProductDisplayUnit) {
  switch (displayUnit) {
    case MallProductDisplayUnit.DAY:
      return 'time.D'
    case MallProductDisplayUnit.MONTH:
      return 'time.M'
    case MallProductDisplayUnit.HOUR:
    default:
      return 'time.H'
  }
}

/** 兑换时长：hours 原值不换算，单位文案按 displayUnit 取 i18n */
export function formatExchangeDurationLabel(
  hours: number,
  displayUnit: MallProductDisplayUnit = MallProductDisplayUnit.HOUR
) {
  if (!hours) return '--'
  return `${hours}${$t(getMallDisplayUnitI18nKey(displayUnit))}`
}

export function getCustomHourBounds(config: MallShopConfig | null, memberType: MallProductMemberType) {
  if (!config) return { min: null, max: null }
  if (memberType === MallProductMemberType.SVIP) {
    return { min: config.svipMinHours, max: config.svipMaxHours }
  }
  return { min: config.vipMinHours, max: config.vipMaxHours }
}

export function getCustomPointsPerHour(config: MallShopConfig | null, memberType: MallProductMemberType) {
  if (!config) return null
  return memberType === MallProductMemberType.SVIP
    ? config.svipPointsPerHour
    : config.vipPointsPerHour
}

export function isCustomHourInputReady(config: MallShopConfig | null, memberType: MallProductMemberType) {
  const { min, max } = getCustomHourBounds(config, memberType)
  return min !== null && max !== null
}

export function isCustomExchangeReady(config: MallShopConfig | null, memberType: MallProductMemberType) {
  if (config?.customEnabled !== true) return false
  if (!isCustomHourInputReady(config, memberType)) return false
  return getCustomPointsPerHour(config, memberType) !== null
}

export function getCustomPoints(
  config: MallShopConfig | null,
  memberType: MallProductMemberType,
  hours: number
) {
  if (!hours || hours <= 0) return null
  const pointsPerHour = getCustomPointsPerHour(config, memberType)
  if (pointsPerHour === null) return null
  return $b(pointsPerHour)
    .times(hours)
    .integerValue(BigNumber.ROUND_CEIL)
    .toNumber()
}

export function getCustomProductPlaceholder(config: MallShopConfig | null, memberType: MallProductMemberType) {
  const { min, max } = getCustomHourBounds(config, memberType)
  if (min === null || max === null) return $t('points.shopCustomHourPlaceholder')
  return $t('points.shopCustomHourPlaceholderRange', { min, max })
}

const MALL_ORDER_MODULE_CUSTOM = MallModuleType.CUSTOM

export function getMallOrderProductName(order: {
  productName?: string | null
  moduleType?: number
  memberType: MallProductMemberType
}) {
  if (order.productName?.trim()) return order.productName.trim()
  if (order.moduleType === MALL_ORDER_MODULE_CUSTOM) {
    return getShopCustomProductTitle(order.memberType)
  }
  return '--'
}

const MALL_HOUR_MS = 60 * 60 * 1000

/** 按 displayUnit 将接口 hours 转为毫秒：1=小时，2=天 */
export function getMallDurationMs(
  value: number,
  displayUnit: MallProductDisplayUnit = MallProductDisplayUnit.HOUR
) {
  switch (displayUnit) {
    case MallProductDisplayUnit.DAY:
      return $b(value).times(24).times(MALL_HOUR_MS).toNumber()
    case MallProductDisplayUnit.MONTH:
      return $b(value).times(30).times(24).times(MALL_HOUR_MS).toNumber()
    case MallProductDisplayUnit.HOUR:
    default:
      return $b(value).times(MALL_HOUR_MS).toNumber()
  }
}

function formatExchangeExpireTime(date: Date) {
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${date.getFullYear()}/${pad(date.getMonth() + 1)}/${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

function getUserMemberTypeFromPermission(permissionType?: UserPermissionType) {
  if (permissionType === UserPermissionType.VIP || permissionType === UserPermissionType.VIP_EXPERIENCE) {
    return MallProductMemberType.VIP
  }
  if (permissionType === UserPermissionType.VIP_PRO || permissionType === UserPermissionType.VIP_PRO_EXPERIENCE) {
    return MallProductMemberType.SVIP
  }
  return null
}

/** 同档会员未过期时从 permissionExpired 累加，否则从当前时间起算 */
export function getExchangeExpireBaseTime(
  productMemberType: MallProductMemberType,
  permissionType?: UserPermissionType,
  permissionExpired?: number
) {
  const now = Date.now()
  if (!permissionExpired || permissionExpired <= now) return now
  if (getUserMemberTypeFromPermission(permissionType) === productMemberType) return permissionExpired
  return now
}

export function getExchangeExpireTimePreview(
  hours: number,
  displayUnit: MallProductDisplayUnit = MallProductDisplayUnit.HOUR,
  baseTimeMs: number = Date.now()
) {
  if (!hours) return '--'
  return formatExchangeExpireTime(new Date(baseTimeMs + getMallDurationMs(hours, displayUnit)))
}

export function getExchangeExpireTimePreviewForMember(
  hours: number,
  displayUnit: MallProductDisplayUnit,
  productMemberType: MallProductMemberType,
  permissionType?: UserPermissionType,
  permissionExpired?: number
) {
  const baseTimeMs = getExchangeExpireBaseTime(productMemberType, permissionType, permissionExpired)
  return getExchangeExpireTimePreview(hours, displayUnit, baseTimeMs)
}

export function buildExchangeDialogData(product: ShopProductCardData): ShopExchangeDialogData {
  return {
    moduleType: product.moduleType,
    memberType: product.memberType,
    productId: Number(product.productId) || undefined,
    title: product.title,
    exchangeHours: product.hours,
    displayUnit: product.displayUnit,
    points: product.points
  }
}

export function buildCustomExchangeDialogData(
  memberType: MallProductMemberType,
  hours: number,
  points: number
): ShopExchangeDialogData {
  return {
    moduleType: MallModuleType.CUSTOM,
    memberType,
    title: getShopCustomProductTitle(memberType),
    exchangeHours: hours,
    displayUnit: MallProductDisplayUnit.HOUR,
    points,
    hours
  }
}

export type ShopExchangeLimitReason = 'vip-to-svip' | 'svip-to-vip'

const PERMISSION_CAN_EXCHANGE_ANY: UserPermissionType[] = [
  UserPermissionType.NORMAL,
  UserPermissionType.VIP_EXPERIENCE,
  UserPermissionType.VIP_PRO_EXPERIENCE
]

/** VIP 仅可兑 VIP 商品，SVIP 仅可兑 SVIP；普通/体验用户不受限 */
export function getExchangePermissionBlock(
  userPermissionType: UserPermissionType | undefined,
  productMemberType: MallProductMemberType
): ShopExchangeLimitReason | null {
  if (userPermissionType === undefined) return null

  if (PERMISSION_CAN_EXCHANGE_ANY.includes(userPermissionType)) return null

  if (userPermissionType === UserPermissionType.VIP) {
    if (productMemberType === MallProductMemberType.SVIP) return 'vip-to-svip'
    return null
  }

  if (userPermissionType === UserPermissionType.VIP_PRO) {
    if (productMemberType === MallProductMemberType.VIP) return 'svip-to-vip'
    return null
  }

  return null
}

export function getMemberProductImage(memberType: MallProductMemberType) {
  switch (memberType) {
    case MallProductMemberType.SVIP:
      return svipProductImage
    case MallProductMemberType.VIP:
      return vipProductImage
    default:
      return vipProductImage
  }
}

function mapMallProductToCard(product: MallProduct): ShopProductCardData {
  return {
    id: product.id,
    productId: product.productId,
    moduleType: product.isDiscount ? MallModuleType.DISCOUNT : MallModuleType.FIXED,
    memberType: product.memberType,
    title: product.name,
    description: getProductDescription(product),
    hours: product.hours,
    displayUnit: product.displayUnit,
    points: product.salePoints,
    originalPoints: product.isDiscount ? product.points : null,
    stockLabel: getStockLabel(product),
    limitReached: isDiscountLimitReached(product)
  }
}

function getStockLabel(product: MallProduct) {
  if (!product.limitEnabled || product.limitCount === null) return ''

  const usedCount = product.usedCount ?? 0
  const remainingCount = Math.max($b(product.limitCount).minus(usedCount).toNumber(), 0)
  return $t('points.shopStockLabel', { remaining: remainingCount, total: product.limitCount })
}

function getProductDescription(product: MallProduct) {
  const durationLabel = getDurationLabel(product)
  const limitLabel = getLimitLabel(product)

  if (durationLabel && limitLabel) {
    return `${durationLabel}, ${limitLabel}`
  }

  return durationLabel || limitLabel || $t('points.shopProductDefaultDesc')
}

function getDurationLabel(product: MallProduct) {
  if (!product.hours) return ''

  const memberLabel = getMemberTypeLabel(product.memberType)

  switch (product.displayUnit) {
    case MallProductDisplayUnit.MONTH:
      return $t('points.shopBenefitMonths', { member: memberLabel, n: product.hours })
    case MallProductDisplayUnit.DAY:
      return $t('points.shopBenefitDays', { member: memberLabel, n: product.hours })
    case MallProductDisplayUnit.HOUR:
    default:
      return $t('points.shopBenefitHours', { member: memberLabel, n: product.hours })
  }
}

function getLimitLabel(product: MallProduct) {
  if (!product.limitEnabled || product.limitCount === null) return ''
  return $t('points.shopLimitRedeemCount', { n: product.limitCount })
}
