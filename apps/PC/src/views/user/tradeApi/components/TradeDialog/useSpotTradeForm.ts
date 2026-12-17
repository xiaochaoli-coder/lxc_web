import type { PlaceOrderResult } from '@valulu/api/tradeOrder'
import type {
  SpotAccountInfoPanelData,
  SpotMarketAmountUnit,
  SpotSubmitDirection,
  TradeDialogSpotInfo,
  TradeDialogSuccessPayload
} from './types'
import { api_getSpotPreOrder, api_placeSpotOrder } from '@valulu/api/tradeOrder'
import { MessagePlugin } from 'tdesign-vue-next'
import { $t } from '@/utils'
import { isApiTradeIpForbidden } from '../../utils/apiTradeIpGuard'
import {
  computeTradeQuantityFromTotal,
  computeTradeTotalFromQuantity,
  createSpotFormState,
  createTakeProfitStopLossState,
  roundTradeDialogValue,
  TRADE_DIALOG_QUOTE_SYMBOL,
  truncateTradeDialogValue
} from './config'
import {
  applyTradeDialogInputRangeOnBlur,
  buildSpotPlacePayload,
  clampTradeDialogPercent,
  formatTradeAvailableBalance,
  formatTradeAvailableBalanceForRow,
  formatTradeNumber,
  formatTradeUsdEstimate,
  hasPositiveTradeAvailableBalance,
  normalizeSpotPreOrder,
  normalizeTradeAvailableBalance,
  roundTradeDialogPercent,
  validateTakeProfitStopLossOnSubmit
} from './tradeDialogHelpers'
import { createEmptyContractAccountInfoPanelData, createEmptySpotAccountInfoPanelData } from './types'

interface UseSpotTradeFormOptions {
  getCanFetchPreOrder: () => boolean
  getCredentialId: () => string
  getDisplaySymbol: () => string
  getMinTradeAmount: () => string
  getMinTradeUsdt: () => string
  getPriceStep: () => string
  getPricePrecision: () => number
  getQuantityPrecision: () => number
  getTradeDirection: () => SpotSubmitDirection
  getTradePasswordToken: () => Promise<string>
  getRequiresTradePassword: () => boolean
  getSymbol: () => string
  isActive: () => boolean
  onSuccess: (payload: TradeDialogSuccessPayload) => void
}

export function useSpotTradeForm(options: UseSpotTradeFormOptions) {
  const form = ref(createSpotFormState())
  const spotInfo = ref<TradeDialogSpotInfo | null>(null)
  const preOrderLoading = ref(false)
  const submitLoading = ref(false)
  let skipNextPriceChangeSideEffect = false
  const shouldSyncPriceFromMarket = ref(false)
  let preOrderRequestId = 0
  /** 最近一次手输来源：交易额为准时不再反算交易额 */
  const valueSyncLeading = ref<'amount' | 'total'>('amount')
  const hasManualAmountInput = ref(false)

  function applyMarketPriceFromPreOrder() {
    const currentPrice = spotInfo.value?.currentPrice
    if (!currentPrice || $b(currentPrice).lte(0))
      return

    if (
      form.value.orderPriceType === 'market'
      || shouldSyncPriceFromMarket.value
      || !form.value.price
    ) {
      assignExternalPrice(currentPrice)
      shouldSyncPriceFromMarket.value = false
    }
  }

  const quoteAvailable = computed(() =>
    normalizeTradeAvailableBalance(spotInfo.value?.availableUsdt)
  )

  const baseAvailable = computed(() =>
    normalizeTradeAvailableBalance(spotInfo.value?.holdingQty)
  )

  function truncateQuantity(value: Parameters<typeof truncateTradeDialogValue>[0]) {
    return truncateTradeDialogValue(value, options.getQuantityPrecision())
  }

  function truncatePrice(value: Parameters<typeof truncateTradeDialogValue>[0]) {
    return truncateTradeDialogValue(value, options.getPricePrecision())
  }

  const sellableAmount = computed(() => formatTradeAvailableBalance(baseAvailable.value))

  const sellableQuoteAmount = computed(() => {
    const holdingQty = baseAvailable.value
    const currentPrice = spotInfo.value?.currentPrice
    if (!holdingQty || $b(holdingQty).lte(0) || !currentPrice || $b(currentPrice).lte(0))
      return '--'

    return formatTradeNumber(
      truncateTradeDialogValue($b(holdingQty).times(currentPrice), options.getPricePrecision())
    )
  })

  const spotAccountInfoPanelData = computed<SpotAccountInfoPanelData>(() => {
    const baseSymbol = options.getDisplaySymbol() || createEmptySpotAccountInfoPanelData().baseSymbol
    const currentPrice = spotInfo.value?.currentPrice ?? ''
    const holdingQty = baseAvailable.value
    const availableUsdt = quoteAvailable.value

    return {
      baseSymbol,
      baseAvailable: formatTradeAvailableBalance(holdingQty),
      baseAvailableUsd: formatTradeUsdEstimate(holdingQty, currentPrice),
      breakevenPrice: '--',
      cumulativePnl: '--',
      quoteSymbol: TRADE_DIALOG_QUOTE_SYMBOL,
      quoteAvailable: formatTradeAvailableBalance(availableUsdt),
      quoteAvailableUsd: formatTradeUsdEstimate(availableUsdt, 1)
    }
  })

  function clear() {
    form.value = createSpotFormState()
    spotInfo.value = null
    preOrderLoading.value = false
    submitLoading.value = false
    hasManualAmountInput.value = false
  }

  function resetMarketAmountUnit() {
    form.value.marketAmountUnit = 'baseCoin'
  }

  function resetPercentSelection() {
    form.value.percent = 0
    form.value.amount = ''
    form.value.total = ''
    form.value.amountInputMode = 'manual'
    valueSyncLeading.value = 'amount'
    hasManualAmountInput.value = false
  }

  function clearTakeProfitStopLossFieldValues() {
    const enabled = form.value.takeProfitStopLoss.enabled
    form.value.takeProfitStopLoss = {
      ...createTakeProfitStopLossState(),
      enabled
    }
  }

  function assignExternalPrice(price: string) {
    skipNextPriceChangeSideEffect = true
    form.value.price = price ? truncatePrice(price) : ''
  }

  function getReferencePrice() {
    return form.value.orderPriceType === 'limit'
      ? form.value.price
      : spotInfo.value?.currentPrice ?? ''
  }

  const referencePrice = computed(() => getReferencePrice())

  const hasSpotPreOrderData = computed(() => !!spotInfo.value && !preOrderLoading.value)

  const canUsePercentScale = computed(() => {
    if (!hasSpotPreOrderData.value)
      return false

    const rawBalance = isBuyDirection()
      ? spotInfo.value?.availableUsdt
      : spotInfo.value?.holdingQty

    return hasPositiveTradeAvailableBalance(rawBalance)
  })

  const availableBalanceAmount = computed(() => {
    const rawBalance = isBuyDirection()
      ? spotInfo.value?.availableUsdt
      : spotInfo.value?.holdingQty

    return formatTradeAvailableBalanceForRow(rawBalance, hasSpotPreOrderData.value)
  })

  function isBuyDirection() {
    return options.getTradeDirection() === 'buy'
  }

  function clampAmountBnToMax(amountBn: ReturnType<typeof $b>) {
    const maxAmountBn = getMaxOrderAmount()
    if (!maxAmountBn || maxAmountBn.lte(0))
      return amountBn

    if (amountBn.gt(maxAmountBn)) {
      const clamped = truncateQuantity(maxAmountBn)
      return clamped ? $b(clamped) : amountBn
    }

    return amountBn
  }

  function getAvailableQuoteBalanceBn() {
    const availableUsdt = quoteAvailable.value
    if (!availableUsdt)
      return null

    return $b(availableUsdt)
  }

  function getAvailableBaseBalanceBn() {
    const holdingQty = baseAvailable.value
    if (!holdingQty)
      return null

    return $b(holdingQty)
  }

  function applyAmountAndDerivedTotal(
    amountBn: ReturnType<typeof $b>,
    syncOptions: { preserveTotal?: boolean } = {}
  ) {
    const price = getReferencePrice()
    const priceBn = $b(price)
    if (!price || priceBn.lte(0) || amountBn.lte(0)) {
      form.value.amount = ''
      if (!syncOptions.preserveTotal)
        form.value.total = ''
      return
    }

    const quantity = truncateQuantity(amountBn)
    if (!quantity) {
      form.value.amount = ''
      if (!syncOptions.preserveTotal)
        form.value.total = ''
      return
    }

    form.value.amount = quantity
    if (!syncOptions.preserveTotal) {
      form.value.total = computeTradeTotalFromQuantity(priceBn, quantity, options.getPricePrecision())
    }
  }

  /** 数量为准：向下取整 → 上限校验 → 交易额 = 价格 × 数量 */
  function normalizeFromAmountInput() {
    if (!form.value.amount) {
      form.value.total = ''
      return
    }

    const quantityBn = $b(truncateQuantity(form.value.amount))
    if (quantityBn.lte(0)) {
      form.value.amount = ''
      form.value.total = ''
      return
    }

    applyAmountAndDerivedTotal(clampAmountBnToMax(quantityBn))
  }

  /** 交易额输入失焦：反算数量（向下取整）→ 上限校验；保留用户输入的交易额 */
  function normalizeFromTotalInput() {
    const price = getReferencePrice()
    const priceBn = $b(price)
    if (!price || !form.value.total || priceBn.lte(0)) {
      form.value.amount = ''
      form.value.total = ''
      return
    }

    const quantity = computeTradeQuantityFromTotal(
      form.value.total,
      priceBn,
      options.getQuantityPrecision()
    )
    if (!quantity) {
      form.value.amount = ''
      form.value.total = ''
      return
    }

    applyAmountAndDerivedTotal(clampAmountBnToMax($b(quantity)), { preserveTotal: true })
  }

  function ensureAmountTotalSyncedBeforeSubmit() {
    if (valueSyncLeading.value === 'total' && form.value.total) {
      normalizeFromTotalInput()
      return
    }

    if (form.value.amount)
      normalizeFromAmountInput()
    else if (form.value.total)
      normalizeFromTotalInput()
  }

  function syncPercent() {
    if (!form.value.percent) {
      form.value.amount = ''
      form.value.total = ''
      return
    }

    const price = getReferencePrice()
    const priceBn = $b(price)

    if (isBuyDirection()) {
      const availableUsdt = getAvailableQuoteBalanceBn()
      if (!availableUsdt || !price || priceBn.lte(0))
        return

      const notionalUsdt = availableUsdt.times(form.value.percent).div(100)
      const quantity = truncateQuantity(notionalUsdt.div(priceBn))
      if (!quantity) {
        form.value.amount = ''
        form.value.total = ''
        return
      }

      form.value.amount = quantity
      form.value.total = computeTradeTotalFromQuantity(priceBn, quantity, options.getPricePrecision())
      return
    }

    const availableBase = getAvailableBaseBalanceBn()
    if (!availableBase)
      return

    const quantity = truncateQuantity(availableBase.times(form.value.percent).div(100))
    if (!quantity) {
      form.value.amount = ''
      form.value.total = ''
      return
    }

    form.value.amount = quantity
    if (price && priceBn.gt(0)) {
      form.value.total = computeTradeTotalFromQuantity(priceBn, quantity, options.getPricePrecision())
      return
    }

    form.value.total = ''
  }

  function getMaxBuyableAmount() {
    const availableUsdt = getAvailableQuoteBalanceBn()
    const price = getReferencePrice()
    const priceBn = $b(price)
    if (!availableUsdt || !price || priceBn.lte(0))
      return null

    return availableUsdt.div(priceBn)
  }

  function getMaxSellableAmount() {
    return getAvailableBaseBalanceBn()
  }

  function getMaxOrderAmount() {
    return isBuyDirection() ? getMaxBuyableAmount() : getMaxSellableAmount()
  }

  function getMaxTotalAmount() {
    if (isBuyDirection())
      return getAvailableQuoteBalanceBn()

    const maxAmount = getMaxSellableAmount()
    const price = getReferencePrice()
    const priceBn = $b(price)
    if (!maxAmount || !price || priceBn.lte(0))
      return null

    return maxAmount.times(priceBn)
  }

  const maxOrderAmount = computed(() => {
    const maxAmountBn = getMaxOrderAmount()
    if (!maxAmountBn)
      return ''

    return truncateQuantity(maxAmountBn)
  })

  const buyableAmount = computed(() => {
    const maxAmount = maxOrderAmount.value
    return maxAmount ? formatTradeNumber(maxAmount) : '--'
  })

  function getMaxTotalAmountText() {
    const maxTotalBn = getMaxTotalAmount()
    if (!maxTotalBn)
      return void 0

    return truncateTradeDialogValue(maxTotalBn, options.getPricePrecision())
  }

  function applyAmountRangeOnBlur() {
    const rangeResult = applyTradeDialogInputRangeOnBlur(form.value.amount, {
      precision: options.getQuantityPrecision()
    })
    form.value.amount = rangeResult.value
  }

  function applyTotalRangeOnBlur() {
    const rangeResult = applyTradeDialogInputRangeOnBlur(form.value.total, {
      precision: options.getPricePrecision()
    })
    form.value.total = rangeResult.value
  }

  function handlePriceBlur() {
    if (form.value.orderPriceType !== 'limit')
      return

    const originalPrice = form.value.price
    const rangeResult = applyTradeDialogInputRangeOnBlur(originalPrice, {
      precision: options.getPricePrecision()
    })

    form.value.price = rangeResult.value ? truncatePrice(rangeResult.value) : ''
  }

  function updatePercentFromManualInput(percent: number) {
    form.value.percent = percent
  }

  function syncPercentFromAmount() {
    if (!canUsePercentScale.value) {
      updatePercentFromManualInput(0)
      return
    }

    if (!form.value.amount) {
      updatePercentFromManualInput(0)
      return
    }

    const amountBn = $b(form.value.amount)
    if (amountBn.lte(0)) {
      updatePercentFromManualInput(0)
      return
    }

    const maxAmount = getMaxOrderAmount()
    if (!maxAmount || maxAmount.lte(0)) {
      updatePercentFromManualInput(0)
      return
    }

    updatePercentFromManualInput(
      roundTradeDialogPercent(amountBn.div(maxAmount).times(100))
    )
  }

  const amountInput = computed({
    get: () => form.value.amount,
    set(value: string) {
      form.value.amountInputMode = 'manual'
      valueSyncLeading.value = 'amount'
      hasManualAmountInput.value = Boolean(value)
      form.value.amount = value
      syncPercentFromAmount()
    }
  })

  const totalInput = computed({
    get: () => form.value.total,
    set(value: string) {
      form.value.amountInputMode = 'manual'
      valueSyncLeading.value = 'total'
      hasManualAmountInput.value = Boolean(value)
      form.value.total = value
    }
  })

  function handleMarketAmountUnitChange(nextUnit: SpotMarketAmountUnit) {
    if (form.value.marketAmountUnit === nextUnit)
      return

    if (nextUnit === 'quoteCoin')
      normalizeFromAmountInput()
    else
      normalizeFromTotalInput()

    form.value.marketAmountUnit = nextUnit
  }

  function handleMarketInputBlur() {
    if (form.value.marketAmountUnit === 'quoteCoin') {
      handleTotalBlur()
      return
    }

    handleAmountBlur()
  }

  function handlePercentScaleChange() {
    if (!canUsePercentScale.value)
      return

    if (!form.value.percent) {
      resetPercentSelection()
      return
    }

    hasManualAmountInput.value = false
    form.value.amountInputMode = 'percent'
    valueSyncLeading.value = 'amount'
    syncPercent()
  }

  function handleAmountBlur() {
    form.value.amountInputMode = 'manual'
    valueSyncLeading.value = 'amount'
    applyAmountRangeOnBlur()

    if (!form.value.amount) {
      form.value.total = ''
      updatePercentFromManualInput(0)
      return
    }

    const roundedAmount = roundTradeDialogValue(form.value.amount, options.getQuantityPrecision())
    if (!roundedAmount || $b(roundedAmount).lte(0)) {
      form.value.amount = ''
      form.value.total = ''
      updatePercentFromManualInput(0)
      return
    }

    applyAmountAndDerivedTotal(clampAmountBnToMax($b(roundedAmount)))
    syncPercentFromAmount()
  }

  function handleTotalBlur() {
    form.value.amountInputMode = 'manual'
    valueSyncLeading.value = 'total'
    applyTotalRangeOnBlur()

    if (!form.value.total) {
      normalizeFromTotalInput()
      updatePercentFromManualInput(0)
      return
    }

    normalizeFromTotalInput()

    const maxTotal = getMaxTotalAmount()
    if (!maxTotal || maxTotal.lte(0))
      return

    updatePercentFromManualInput(
      clampTradeDialogPercent($b(form.value.total).div(maxTotal).times(100))
    )
  }

  function validateTakeProfitStopLoss(direction: SpotSubmitDirection) {
    const fields = form.value.takeProfitStopLoss
    const result = validateTakeProfitStopLossOnSubmit({
      enabled: fields.enabled,
      side: direction === 'buy' ? 'long' : 'short',
      referencePrice: getReferencePrice(),
      takeProfitTriggerPrice: fields.takeProfitTriggerPrice,
      stopLossTriggerPrice: fields.stopLossTriggerPrice
    })

    if (result === true)
      return true

    MessagePlugin.error(result.message).then()
    return false
  }

  function resolveOrderNotionalUsdt() {
    const referencePrice = form.value.orderPriceType === 'limit'
      ? form.value.price
      : spotInfo.value?.currentPrice ?? ''

    if (!referencePrice || !form.value.amount)
      return ''

    return computeTradeTotalFromQuantity(
      referencePrice,
      form.value.amount,
      options.getPricePrecision()
    )
  }

  function validateMinPrice() {
    if (form.value.orderPriceType !== 'limit')
      return true

    if (!form.value.price) {
      MessagePlugin.error($t('user.tradeDialogPriceRequired')).then()
      return false
    }

    return true
  }

  function validateMarketBuyReferencePrice(direction: SpotSubmitDirection) {
    if (form.value.orderPriceType !== 'market' || direction !== 'buy')
      return true

    const price = getReferencePrice()
    if (price && $b(price).gt(0))
      return true

    MessagePlugin.error($t('user.tradeDialogPriceRequired')).then()
    return false
  }

  function validateMinTradeAmount() {
    const minTradeAmount = options.getMinTradeAmount()
    const minTradeAmountBn = $b(minTradeAmount)
    if (!minTradeAmount || minTradeAmountBn.isNaN() || minTradeAmountBn.lte(0))
      return true

    const amountBn = $b(form.value.amount)
    if (!amountBn.isNaN() && amountBn.gte(minTradeAmountBn))
      return true

    MessagePlugin.error(
      `${$t('user.tradeDialogMinOrderAmount')}: ${formatTradeNumber(minTradeAmount)} ${options.getDisplaySymbol()}`
    ).then()
    return false
  }

  function validateMinTradeUsdt() {
    const minTradeUsdt = options.getMinTradeUsdt()
    const minTradeUsdtBn = $b(minTradeUsdt)
    if (!minTradeUsdt || minTradeUsdtBn.isNaN() || minTradeUsdtBn.lte(0))
      return true

    const orderNotionalUsdt = resolveOrderNotionalUsdt()
    const orderNotionalUsdtBn = $b(orderNotionalUsdt)
    if (!orderNotionalUsdtBn.isNaN() && orderNotionalUsdtBn.gte(minTradeUsdtBn))
      return true

    MessagePlugin.error(
      `${$t('user.tradeDialogMinOrderValue')}: ${formatTradeNumber(minTradeUsdt)} ${TRADE_DIALOG_QUOTE_SYMBOL}`
    ).then()
    return false
  }

  function validateEnteredOrderAmount() {
    if (!hasManualAmountInput.value && !form.value.percent)
      return true

    const amountBn = $b(form.value.amount)
    if (form.value.amount && !amountBn.isNaN() && amountBn.gt(0))
      return true

    MessagePlugin.error($t('user.tradeDialogBelowMinOrderValue')).then()
    return false
  }

  function validate(direction: SpotSubmitDirection) {
    if (!validateMinPrice())
      return false

    if (!validateMarketBuyReferencePrice(direction))
      return false

    if (!validateEnteredOrderAmount())
      return false

    if (!form.value.amount) {
      MessagePlugin.error($t('user.tradeDialogAmountRequired')).then()
      return false
    }

    if (!validateMinTradeAmount() || !validateMinTradeUsdt())
      return false

    return validateTakeProfitStopLoss(direction)
  }

  async function fetchPreOrder(force = false) {
    const symbol = options.getSymbol()
    if ((!force && !options.isActive()) || !symbol || !options.getCanFetchPreOrder() || !options.getCredentialId())
      return

    if (isApiTradeIpForbidden())
      return

    const requestId = ++preOrderRequestId
    preOrderLoading.value = true
    try {
      const response = await api_getSpotPreOrder({
        symbol,
        credentialId: options.getCredentialId() || void 0
      })
      if (requestId !== preOrderRequestId)
        return

      spotInfo.value = normalizeSpotPreOrder(response)
      applyMarketPriceFromPreOrder()
    } finally {
      if (requestId === preOrderRequestId)
        preOrderLoading.value = false
    }
  }

  async function refreshPreOrder(force = false) {
    await fetchPreOrder(force)
  }

  async function submit(direction: SpotSubmitDirection) {
    if (submitLoading.value)
      return

    ensureAmountTotalSyncedBeforeSubmit()

    if (!validate(direction))
      return

    try {
      submitLoading.value = true
      const tradePasswordToken = await options.getTradePasswordToken()
      if (options.getRequiresTradePassword() && !tradePasswordToken)
        return

      const result = await api_placeSpotOrder(buildSpotPlacePayload(
        form.value,
        {
          symbol: options.getSymbol(),
          credentialId: options.getCredentialId(),
          referencePrice: referencePrice.value,
          referencePricePrecision: options.getPricePrecision()
        },
        direction,
        tradePasswordToken || void 0
      ))

      options.onSuccess(resolveSuccessPayload(result, direction))
    } finally {
      submitLoading.value = false
    }
  }

  function resolveSuccessPayload(result: PlaceOrderResult, direction: SpotSubmitDirection): TradeDialogSuccessPayload {
    return {
      mode: 'spot',
      orderId: result.orderId,
      status: result.status,
      symbol: options.getSymbol(),
      credentialId: options.getCredentialId(),
      direction
    }
  }

  function getSpotAccountInfo() {
    return spotAccountInfoPanelData.value
  }

  function getContractAccountInfo() {
    return createEmptyContractAccountInfoPanelData()
  }

  function getAccountInfoLoading() {
    return preOrderLoading.value
  }

  watch(
    () => options.getSymbol(),
    (symbol, oldSymbol) => {
      if (!options.isActive() || !symbol || oldSymbol === void 0 || symbol === oldSymbol)
        return

      shouldSyncPriceFromMarket.value = true
    }
  )

  watch(
    [
      () => options.isActive(),
      () => options.getSymbol(),
      () => options.getCredentialId(),
      () => options.getCanFetchPreOrder()
    ],
    ([isActive, symbol, credentialId, canFetchPreOrder], oldValues) => {
      const [
        oldActive,
        oldSymbol,
        oldCredentialId
      ] = oldValues ?? []

      if (!isActive || !symbol || !canFetchPreOrder || !credentialId) {
        if (!symbol || !canFetchPreOrder || !credentialId) {
          spotInfo.value = null
          preOrderLoading.value = false
        }
        return
      }

      if (oldActive && (symbol !== oldSymbol || credentialId !== oldCredentialId)) {
        resetPercentSelection()
        resetMarketAmountUnit()
        spotInfo.value = null
        shouldSyncPriceFromMarket.value = true
      }

      void fetchPreOrder()
    },
    { immediate: true }
  )

  watch(() => form.value.orderPriceType, (value, prevValue) => {
    if (value === 'market') {
      assignExternalPrice(spotInfo.value?.currentPrice ?? '')
      form.value.total = ''
      valueSyncLeading.value = 'amount'
      resetMarketAmountUnit()
    } else if (!form.value.price && spotInfo.value?.currentPrice) {
      assignExternalPrice(spotInfo.value.currentPrice)
      resetMarketAmountUnit()
    }

    if (prevValue !== void 0 && value !== prevValue) {
      resetMarketAmountUnit()
      clearTakeProfitStopLossFieldValues()
    }
  })

  watch(() => spotInfo.value?.currentPrice, value => {
    if (!value)
      return

    applyMarketPriceFromPreOrder()
  })

  watch(
    () => [
      spotInfo.value?.availableUsdt,
      spotInfo.value?.holdingQty,
      spotInfo.value?.currentPrice,
      form.value.percent,
      options.getTradeDirection()
    ] as const,
    () => {
      if (form.value.amountInputMode !== 'percent' || !form.value.percent)
        return

      syncPercent()
    }
  )

  watch(() => form.value.price, (price, prevPrice) => {
    if (skipNextPriceChangeSideEffect) {
      skipNextPriceChangeSideEffect = false
      return
    }

    if (form.value.orderPriceType !== 'limit' || price === prevPrice)
      return

    resetPercentSelection()
    clearTakeProfitStopLossFieldValues()
  })

  watch(() => options.getTradeDirection(), (direction, prevDirection) => {
    if (prevDirection === void 0 || direction === prevDirection)
      return

    resetPercentSelection()
    resetMarketAmountUnit()
    clearTakeProfitStopLossFieldValues()
  })

  watch(canUsePercentScale, canUse => {
    if (!canUse && form.value.percent)
      resetPercentSelection()
  })

  return {
    amountInput,
    availableBalanceAmount,
    buyableAmount,
    canUsePercentScale,
    clear,
    form,
    totalInput,
    getSpotAccountInfo,
    getContractAccountInfo,
    getAccountInfoLoading,
    spotAccountInfoPanelData,
    preOrderLoading,
    sellableAmount,
    sellableQuoteAmount,
    spotInfo,
    referencePrice,
    submit,
    submitLoading,
    handleMarketAmountUnitChange,
    handleMarketInputBlur,
    handlePercentScaleChange,
    handlePriceBlur,
    handleAmountBlur,
    handleTotalBlur,
    refreshPreOrder: () => refreshPreOrder(true)
  }
}
