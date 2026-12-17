import type { PointDeductConfig } from '@valulu/api/point'
import type { MaybeRef } from 'vue'
import { api_pointDeductConfig } from '@valulu/api/point'
import { PointBizType } from '@valulu/enums'
import { toValue } from 'vue'
import { useUserStore } from '@/stores/user'

interface PointDeductProduct {
  id: string | number
  price: string | number
  payPrice: string | number
}

export const POINT_DEDUCT_U_STEP = 0.1

interface PointDeductBoundsState {
  eligible: boolean
  maxU: number
  pointToUsdtRatio: number
  balance: number
}

export function useVipPointDeduct(
  selectedProduct: Ref<PointDeductProduct | undefined>,
  bizType: MaybeRef<PointBizType> = PointBizType.VIP
) {
  const userStore = useUserStore()

  const deductConfig = ref<PointDeductConfig | null>(null)
  const selectedDeductU = ref(0)
  const pointDeductEnabled = ref(true)

  const pointDeductBounds = computed((): PointDeductBoundsState | null => {
    const product = selectedProduct.value
    const cfg = deductConfig.value
    if (!product || !cfg) return null
    const ratio = Number(cfg.pointToUsdtRatio) || 0
    const maxPct = Number(cfg.maxDeductPercent) || 0
    const balance = Math.max(0, Math.floor(Number(cfg.balance) || 0))
    if (ratio <= 0 || maxPct <= 0) {
      return { eligible: false, maxU: 0, pointToUsdtRatio: ratio, balance }
    }
    const payU = $b(product.payPrice)
    if (payU.lte(0)) return null
    const maxByOrderU = payU.times(maxPct).div(100)
    const maxByBalanceU = $b(balance).div(ratio)
    const maxUraw = maxByOrderU.lte(maxByBalanceU) ? maxByOrderU : maxByBalanceU
    const stepCount = Math.floor(Number(maxUraw) / POINT_DEDUCT_U_STEP + 1e-9)
    const maxU = $b(stepCount).times(POINT_DEDUCT_U_STEP).toNumber()
    if (maxU < POINT_DEDUCT_U_STEP) {
      return { eligible: false, maxU: 0, pointToUsdtRatio: ratio, balance }
    }
    return { eligible: true, maxU, pointToUsdtRatio: ratio, balance }
  })

  const pointDeductUsePoints = computed(() => {
    const bounds = pointDeductBounds.value
    if (!bounds?.eligible || selectedDeductU.value <= 0) return 0
    const raw = $b(selectedDeductU.value).times(bounds.pointToUsdtRatio)
    const points = Math.round(Number(raw))
    return Math.min(Math.max(0, points), bounds.balance)
  })

  const orderMaxPointsByRule = computed(() => {
    const product = selectedProduct.value
    const cfg = deductConfig.value
    if (!product || !cfg) return 0
    const ratio = Number(cfg.pointToUsdtRatio) || 0
    const maxPct = Number(cfg.maxDeductPercent) || 0
    if (ratio <= 0 || maxPct <= 0) return 0
    return Math.floor(
      $b(product.payPrice)
        .times(maxPct)
        .div(100)
        .times(ratio)
        .toNumber() + 1e-9
    )
  })

  const pointMaxPoints = computed(() => {
    const bounds = pointDeductBounds.value
    if (!bounds?.eligible) return 0
    return Math.min(
      Math.floor($b(bounds.maxU).times(bounds.pointToUsdtRatio).toNumber() + 1e-9),
      bounds.balance
    )
  })

  const pointDeductPointStep = computed(() => {
    const bounds = pointDeductBounds.value
    if (!bounds?.eligible) return 1
    const pointsPer01U = $b(bounds.pointToUsdtRatio).times(POINT_DEDUCT_U_STEP)
    return Math.max(1, Math.round(Number(pointsPer01U)))
  })

  function normalizeDeductU(value: number) {
    const steps = Math.round(value / POINT_DEDUCT_U_STEP)
    return $b(steps).times(POINT_DEDUCT_U_STEP).toNumber()
  }

  function onInputPointsChange(raw: number) {
    const bounds = pointDeductBounds.value
    if (!bounds?.eligible || !pointDeductEnabled.value) return
    const step = pointDeductPointStep.value
    let points = Math.floor(Number(raw) || 0)
    points = Math.min(points, bounds.balance, pointMaxPoints.value)
    points = Math.max(0, points)
    points = Math.round(points / step) * step
    points = Math.min(points, pointMaxPoints.value)
    const u = $b(points).div(bounds.pointToUsdtRatio)
    selectedDeductU.value = normalizeDeductU(Number(u))
  }

  const pointsForInput = computed({
    get: () => (pointDeductEnabled.value ? pointDeductUsePoints.value : 0),
    set: (value: number) => onInputPointsChange(Number(value) || 0)
  })

  const orderPriceOriginalDisplay = computed(() => {
    const product = selectedProduct.value
    if (!product) return '0'
    return $b(product.price).toPrice()
  })

  const orderActivityDiscountDisplay = computed(() => {
    const product = selectedProduct.value
    if (!product) return '0'
    const original = $b(product.price)
    const pay = $b(product.payPrice)
    if (original.lte(pay) || original.isZero()) return '0'
    return original.minus(pay).toPrice()
  })

  const showOrderActivityDiscount = computed(() => {
    const product = selectedProduct.value
    if (!product) return false
    return $b(product.price).comparedTo($b(product.payPrice)) > 0
  })

  const pointsDeductUAmount = computed(() => {
    if (!pointDeductEnabled.value) return $b(0)
    const bounds = pointDeductBounds.value
    if (!bounds?.eligible || pointDeductUsePoints.value <= 0) return $b(0)
    return $b(pointDeductUsePoints.value).div(bounds.pointToUsdtRatio)
  })

  const orderPayableAfterPointsDisplay = computed(() => {
    const product = selectedProduct.value
    if (!product) return '0'
    return $b(product.payPrice).minus(pointsDeductUAmount.value).toPrice()
  })

  const pointsDeductUAmountDisplay = computed(() => pointsDeductUAmount.value.toFixed(2))

  watch(pointDeductBounds, bounds => {
    if (!bounds) return
    if (!bounds.eligible) {
      pointDeductEnabled.value = false
      selectedDeductU.value = 0
      return
    }
    if (selectedDeductU.value > bounds.maxU) {
      selectedDeductU.value = bounds.maxU
    }
  }, { immediate: true })

  watch(pointDeductEnabled, enabled => {
    if (!enabled) {
      selectedDeductU.value = 0
    }
  })

  watch(selectedDeductU, value => {
    const bounds = pointDeductBounds.value
    if (!bounds?.eligible) {
      if (value !== 0) {
        selectedDeductU.value = 0
      }
      return
    }
    const normalized = normalizeDeductU(value)
    const clamped = Math.min(Math.max(0, normalized), bounds.maxU)
    if (clamped !== value) {
      selectedDeductU.value = clamped
    }
  })

  async function loadDeductConfig() {
    if (!userStore.isLogin) {
      deductConfig.value = null
      return
    }
    const productId = selectedProduct.value?.id
    if (!productId) {
      deductConfig.value = null
      return
    }
    try {
      deductConfig.value = await api_pointDeductConfig(toValue(bizType), productId)
    } catch {
      deductConfig.value = null
    }
  }

  function getUsePointsForOrder() {
    return pointDeductEnabled.value ? pointDeductUsePoints.value : 0
  }

  return {
    POINT_DEDUCT_U_STEP,
    deductConfig,
    selectedDeductU,
    pointDeductEnabled,
    pointDeductBounds,
    pointDeductUsePoints,
    orderMaxPointsByRule,
    pointMaxPoints,
    pointDeductPointStep,
    pointsForInput,
    orderPriceOriginalDisplay,
    orderActivityDiscountDisplay,
    showOrderActivityDiscount,
    pointsDeductUAmountDisplay,
    orderPayableAfterPointsDisplay,
    loadDeductConfig,
    getUsePointsForOrder
  }
}
