import type { ValueClawCreditProduct } from '@valulu/api/order'
import { $b } from '@/utils'

export const VALUE_CLAW_DIY_DEFAULT_STEP = 1000
export const VALUE_CLAW_DIY_DEFAULT_MAX_TOTAL = 100_000_000

export function isValueClawDiyProduct(product?: Pick<ValueClawCreditProduct, 'diy'> | null): boolean {
  return Number(product?.diy) === 1
}

export function getDiyCreditStep(product: Pick<ValueClawCreditProduct, 'creditStep'>): number {
  const step = Number(product.creditStep)
  return step > 0 ? Math.trunc(step) : VALUE_CLAW_DIY_DEFAULT_STEP
}

export function getDiyMinCreditCount(product: Pick<ValueClawCreditProduct, 'creditCount' | 'minCreditCount'>): number {
  const min = Number(product.minCreditCount)
  if (min > 0)
    return Math.trunc(min)
  const template = Number(product.creditCount)
  return template > 0 ? Math.trunc(template) : VALUE_CLAW_DIY_DEFAULT_STEP
}

export function getDiyMaxTotalCreditCount(product: Pick<ValueClawCreditProduct, 'maxTotalCreditCount'>): number {
  const max = Number(product.maxTotalCreditCount)
  return max > 0 ? Math.trunc(max) : VALUE_CLAW_DIY_DEFAULT_MAX_TOTAL
}

/** 当前件数下每件可用的最大 DIY 额度（已按步长对齐） */
export function getDiyMaxCreditForQuantity(
  product: Pick<ValueClawCreditProduct, 'creditCount' | 'creditStep' | 'minCreditCount' | 'maxTotalCreditCount'>,
  quantity: number
): number {
  const qty = Math.max(1, Math.trunc(quantity) || 1)
  const step = getDiyCreditStep(product)
  const maxTotal = getDiyMaxTotalCreditCount(product)
  return Math.floor(maxTotal / qty / step) * step
}

export function normalizeDiyCreditCount(
  product: Pick<ValueClawCreditProduct, 'creditCount' | 'creditStep' | 'minCreditCount' | 'maxTotalCreditCount'>,
  creditCount: number,
  quantity = 1
): number {
  const step = getDiyCreditStep(product)
  const min = getDiyMinCreditCount(product)
  const max = getDiyMaxCreditForQuantity(product, quantity)
  if (max < min)
    return min

  let value = Math.trunc(Number(creditCount) || 0)
  value = Math.max(min, Math.min(max, value))
  value = Math.round(value / step) * step
  if (value < min)
    value = min
  if (value > max)
    value = Math.floor(max / step) * step
  return value
}

export function isDiyCreditValid(
  product: Pick<ValueClawCreditProduct, 'creditCount' | 'creditStep' | 'minCreditCount' | 'maxTotalCreditCount'>,
  creditCount: number,
  quantity: number
): boolean {
  const step = getDiyCreditStep(product)
  const min = getDiyMinCreditCount(product)
  const maxTotal = getDiyMaxTotalCreditCount(product)
  const qty = Math.max(1, Math.trunc(quantity) || 1)
  const credit = Math.trunc(Number(creditCount) || 0)
  if (credit < min)
    return false
  if (credit % step !== 0)
    return false
  if (credit * qty > maxTotal)
    return false
  const maxForQty = getDiyMaxCreditForQuantity(product, qty)
  return maxForQty >= min && credit <= maxForQty
}

/** 前端展示用预估价；最终金额以创建订单接口为准 */
export function estimateDiyOrderAmount(
  product: Pick<ValueClawCreditProduct, 'creditCount' | 'price' | 'payPrice'>,
  creditCount: number,
  quantity = 1
): { origin: number, pay: number } {
  const base = Number(product.creditCount) || 0
  const qty = Math.max(1, Math.trunc(quantity) || 1)
  const credit = Math.max(0, Number(creditCount) || 0)
  if (base <= 0 || credit <= 0) {
    return { origin: 0, pay: 0 }
  }
  const ratio = $b(credit).div(base).times(qty)
  return {
    origin: Number(ratio.times(product.price).toPrice()),
    pay: Number(ratio.times(product.payPrice).toPrice())
  }
}
