import type { WithdrawChainItem } from '@valulu/api/withdraw'
import type { ComputedRef, Ref } from 'vue'
import BigNumber from '@valulu/bignumber'
import { $b } from '@/utils'

/** 下拉项：链路信息 + TDesign Select 所需 label/value */
export type WithdrawChainOption = WithdrawChainItem & { label: string, value: string }

interface PointDeductContextIneligible {
  eligible: false
  step: number
  ratio: number
  balance: number
}

interface PointDeductContextEligible {
  eligible: true
  step: number
  ratio: number
  balance: number
  minPoints: number
  maxPoints: number
  maxDeductPercent: number
  deductMinPercent: number
}

export type PointDeductContext = PointDeductContextIneligible | PointDeductContextEligible

export function useWithdrawPointDeduct(deps: {
  chainRow: ComputedRef<WithdrawChainOption | undefined>
  fee: ComputedRef<number>
  loading: Ref<boolean>
}) {
  const pointDeductEnabled = ref(false)
  const selectedUsePoints = ref(0)

  const pointDeductContext = computed((): PointDeductContext => {
    const row = deps.chainRow.value
    if (!row || deps.loading.value) {
      return { eligible: false, step: 1, ratio: 0, balance: 0 }
    }

    const feeVal = Number(deps.fee.value) || 0
    const ratio = Number(row.pointToUsdtRatio) || 0
    const maxPct = Number(row.maxDeductPercent) || 0
    const minPct = Number(row.deductMinPercent) || 0
    const step = Math.max(1, Math.floor(Number(row.pointStep) || 1))
    const balance = Math.max(0, Math.floor(Number(row.pointBalance) || 0))

    if (feeVal <= 0 || ratio <= 0 || maxPct <= 0) {
      return { eligible: false, step, ratio, balance }
    }

    const feeB = $b(feeVal)
    const maxPointsByRule = $b(feeB)
      .times(maxPct)
      .div(100)
      .times(ratio)
      .div(step)
      .integerValue(BigNumber.ROUND_FLOOR)
      .times(step)
      .toNumber()

    const maxByBal = $b(balance)
      .div(step)
      .integerValue(BigNumber.ROUND_FLOOR)
      .times(step)
      .toNumber()

    const maxPoints = Math.min(maxPointsByRule, maxByBal)

    let minPoints = 0
    if (minPct > 0) {
      minPoints = $b(feeB)
        .times(minPct)
        .div(100)
        .times(ratio)
        .div(step)
        .integerValue(BigNumber.ROUND_CEIL)
        .times(step)
        .toNumber()
      if (minPoints > maxPoints || maxPoints < step) {
        return { eligible: false, step, ratio, balance }
      }
    }

    if (maxPoints < step) {
      return { eligible: false, step, ratio, balance }
    }

    return {
      eligible: true,
      step,
      ratio,
      balance,
      minPoints,
      maxPoints,
      maxDeductPercent: maxPct,
      deductMinPercent: minPct
    }
  })

  function clampPoints(value: number): number {
    const ctx = pointDeductContext.value
    if (!ctx.eligible) return 0
    let clamped = $b(value)
      .div(ctx.step)
      .integerValue(BigNumber.ROUND_FLOOR)
      .times(ctx.step)
      .toNumber()
    clamped = Math.min(clamped, ctx.maxPoints)
    clamped = Math.max(clamped, ctx.minPoints)
    return clamped
  }

  watch(
    pointDeductContext,
    ctx => {
      if (!ctx.eligible) {
        pointDeductEnabled.value = false
        selectedUsePoints.value = 0
        return
      }
      if (pointDeductEnabled.value) {
        selectedUsePoints.value = clampPoints(selectedUsePoints.value)
      } else {
        selectedUsePoints.value = ctx.maxPoints
      }
    },
    { immediate: true }
  )

  watch(pointDeductEnabled, enabled => {
    const ctx = pointDeductContext.value
    if (!ctx.eligible) return
    if (enabled) {
      selectedUsePoints.value = clampPoints(selectedUsePoints.value || ctx.maxPoints)
    }
  })

  const effectiveUsePoints = computed(() => {
    const ctx = pointDeductContext.value
    if (!ctx.eligible || !pointDeductEnabled.value) return 0
    return clampPoints(selectedUsePoints.value)
  })

  const pointDeductUsdt = computed(() => {
    const ctx = pointDeductContext.value
    if (!ctx.eligible || !pointDeductEnabled.value || effectiveUsePoints.value <= 0) {
      return $b(0)
    }
    return $b(effectiveUsePoints.value).div(ctx.ratio)
  })

  function onInputPointsChange(raw: number) {
    const ctx = pointDeductContext.value
    if (!ctx.eligible || !pointDeductEnabled.value) return
    selectedUsePoints.value = clampPoints(Number(raw) || 0)
  }

  return {
    pointDeductEnabled,
    selectedUsePoints,
    effectiveUsePoints,
    pointDeductContext,
    pointDeductUsdt,
    clampPoints,
    onInputPointsChange
  }
}
