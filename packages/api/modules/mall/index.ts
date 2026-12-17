import { alova } from '../../provider'

export enum MallProductMemberType {
  VIP = 1,
  SVIP = 2
}

/** 模块类型：1=固定套餐、2=折扣活动、3=自定义兑换 */
export enum MallModuleType {
  FIXED = 1,
  DISCOUNT = 2,
  CUSTOM = 3
}

/** 展示单位：1=小时，2=天 */
export enum MallProductDisplayUnit {
  HOUR = 1,
  DAY = 2,
  MONTH = 3
}

/** GET /mall/module-switch */
export interface MallModuleSwitchVo {
  fixedModuleEnabled?: boolean
  discountModuleEnabled?: boolean
  customEnabled?: boolean
}

/** GET /mall/custom-config */
export interface MallCustomConfigVo {
  vipPointsPerHour?: number
  svipPointsPerHour?: number
  vipMinHours?: number
  vipMaxHours?: number
  svipMinHours?: number
  svipMaxHours?: number
}

/** GET /mall/products 商品项 */
export interface MallProductVo {
  productId: string | number
  name: string
  memberType: MallProductMemberType
  hours: number
  displayUnit: MallProductDisplayUnit
  points: number
  discountedPoints?: string | number | null
  limitEnabled?: string | number | null
  limitCount?: string | number | null
  usedCount?: string | number | null
}

/** 页面用商城配置（module-switch + custom-config 合并；字段缺失为 null） */
export interface MallShopConfig {
  customEnabled: boolean | null
  vipPointsPerHour: number | null
  svipPointsPerHour: number | null
  vipMinHours: number | null
  vipMaxHours: number | null
  svipMinHours: number | null
  svipMaxHours: number | null
  fixedModuleEnabled: boolean | null
  discountModuleEnabled: boolean | null
}

/** 前台商品（适配后） */
export interface MallProduct {
  id: number
  productId: string
  name: string
  memberType: MallProductMemberType
  hours: number
  displayUnit: MallProductDisplayUnit
  /** 标价积分 */
  points: number
  /** 折后积分；无折扣时与 points 相同 */
  salePoints: number
  isDiscount: boolean
  limitEnabled: boolean
  limitCount: number | null
  usedCount: number | null
}

export function parseMallFlexibleNumber(value: unknown) {
  if (typeof value === 'number' && Number.isFinite(value)) return value

  if (typeof value === 'string' && value.trim()) {
    const parsedValue = Number(value)
    if (Number.isFinite(parsedValue)) return parsedValue
  }

  return null
}

function parseMallBoolean(value: unknown): boolean | null {
  if (typeof value === 'boolean') return value
  const numeric = parseMallFlexibleNumber(value)
  if (numeric === 1) return true
  if (numeric === 0) return false
  return null
}

export function buildMallShopConfig(
  moduleSwitch: MallModuleSwitchVo | null | undefined,
  customConfig: MallCustomConfigVo | null | undefined
): MallShopConfig | null {
  if (!moduleSwitch && !customConfig) return null

  return {
    customEnabled: moduleSwitch ? parseMallBoolean(moduleSwitch.customEnabled) : null,
    fixedModuleEnabled: moduleSwitch ? parseMallBoolean(moduleSwitch.fixedModuleEnabled) : null,
    discountModuleEnabled: moduleSwitch ? parseMallBoolean(moduleSwitch.discountModuleEnabled) : null,
    vipPointsPerHour: customConfig ? parseMallFlexibleNumber(customConfig.vipPointsPerHour) : null,
    svipPointsPerHour: customConfig ? parseMallFlexibleNumber(customConfig.svipPointsPerHour) : null,
    vipMinHours: customConfig ? parseMallFlexibleNumber(customConfig.vipMinHours) : null,
    vipMaxHours: customConfig ? parseMallFlexibleNumber(customConfig.vipMaxHours) : null,
    svipMinHours: customConfig ? parseMallFlexibleNumber(customConfig.svipMinHours) : null,
    svipMaxHours: customConfig ? parseMallFlexibleNumber(customConfig.svipMaxHours) : null
  }
}

export function adaptMallProduct(vo: MallProductVo): MallProduct {
  const productId = String(vo.productId ?? '')
  const points = parseMallFlexibleNumber(vo.points) ?? 0
  const discountedPoints = parseMallFlexibleNumber(vo.discountedPoints)
  const limitCount = parseMallFlexibleNumber(vo.limitCount)
  const usedCount = parseMallFlexibleNumber(vo.usedCount)
  const limitEnabledValue = parseMallFlexibleNumber(vo.limitEnabled)
  const isDiscount = discountedPoints !== null

  return {
    id: Number(productId) || 0,
    productId,
    name: vo.name ?? '',
    memberType: vo.memberType,
    hours: parseMallFlexibleNumber(vo.hours) ?? 0,
    displayUnit: vo.displayUnit ?? MallProductDisplayUnit.HOUR,
    points,
    salePoints: isDiscount ? (discountedPoints ?? points) : points,
    isDiscount,
    limitEnabled: limitEnabledValue === 1,
    limitCount,
    usedCount
  }
}

export function adaptMallProducts(response: MallProductVo[] | { list?: MallProductVo[] } | null | undefined) {
  if (Array.isArray(response)) return response.map(adaptMallProduct)
  if (Array.isArray(response?.list)) return response.list.map(adaptMallProduct)
  return []
}

export interface MallExchangeForm {
  productId?: number
  moduleType?: MallModuleType
  memberType?: MallProductMemberType
  hours?: number
}

export interface MallExchangeResult {
  orderNo: string
  newExpiredTime: string
  remainingBalance: number
}

export function api_mallModuleSwitch() {
  return alova.Get<MallModuleSwitchVo>('/mall/module-switch')
}

export function api_mallCustomConfig() {
  return alova.Get<MallCustomConfigVo>('/mall/custom-config')
}

export function api_mallProducts(params?: { memberType?: MallProductMemberType }) {
  return alova.Get<MallProductVo[]>('/mall/products', { params })
}

export function api_mallExchange(data: MallExchangeForm) {
  return alova.Post<MallExchangeResult>('/mall/exchange', data)
}

export interface MallOrderPageForm {
  page?: number
  pageSize?: number
}

export interface MallOrderVo {
  orderNo: string
  productName?: string | null
  moduleType?: number
  memberType: MallProductMemberType
  hours: number
  displayUnit?: MallProductDisplayUnit
  originPoints?: number
  actualPoints: number
  newExpiredTime: string
  createTime: string
}

export interface MallOrderPageResult {
  total: number
  list: MallOrderVo[]
}

export function api_mallOrdersPage(data: MallOrderPageForm) {
  return alova.Post<MallOrderPageResult>('/mall/orders/page', data)
}
