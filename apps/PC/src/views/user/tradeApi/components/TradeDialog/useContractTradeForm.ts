import type { FuturesLeverageInfo, PlaceOrderResult } from '@valulu/api/tradeOrder'
import type { LeverageAdjustPayload } from './LeverageAdjustDialog.vue'
import type {
  ContractAccountInfoPanelData,
  ContractAccountInfoRow,
  ContractAmountUnit,
  ContractOrderConfirmSnapshot,
  ContractSubmitDirection,
  MarginMode,
  SelectOption,
  TradeDialogContractInfo,
  TradeDialogContractPosition,
  TradeDialogSuccessPayload
} from './types'
import { api_getFuturesPositionsByToken } from '@valulu/api/tradeApi'
import {
  api_getFuturesLeverageInfo,
  api_getFuturesPreOrder,
  api_placeFuturesOrder,
  api_postFuturesMaxOpenAvailable,
  api_setFuturesLeverage
} from '@valulu/api/tradeOrder'
import { MessagePlugin } from 'tdesign-vue-next'
import { useTradeStore } from '@/stores/trade'
import { $t } from '@/utils'
import { useFuturesLeverageUpdatedBus } from '../../eventBus'
import { isApiTradeIpForbidden } from '../../utils/apiTradeIpGuard'
import {
  createContractFormState,
  TRADE_DIALOG_FUTURES_PRODUCT_TYPE,
  TRADE_DIALOG_MARGIN_COIN,
  TRADE_DIALOG_MAX_OPEN_DEBUG,
  TRADE_DIALOG_QUOTE_SYMBOL,
  truncateTradeDialogValue
} from './config'
import {
  applyTradeDialogInputRangeOnBlur,
  buildFuturesPlacePayload,
  buildTradeDialogLeverageMarks,
  clampTradeDialogLeverage,
  convertContractPercentToQuantity,
  convertContractQuantityToCost,
  convertContractQuantityToValue,
  debugConsoleLog,
  formatContractConfirmEstimatedFeeDisplay,
  formatRate,
  formatSignedTradeDialogAssetPnl,
  formatTakeProfitStopLossConfirmPriceDisplay,
  formatTradeDialogContractExpiryDate,
  formatTradeNumber,
  normalizeFuturesPreOrder,
  resolveContractConfirmLiquidationDisplayAsync,
  resolveContractEstimateFeeRate,
  resolveContractHoldSideFromDirection,
  resolveContractLiquidationPriceBySide,
  resolveContractSubmitQuantity,
  resolveTradeDialogLeverageRange,
  sumContractPositionField,
  TRADE_DIALOG_CONTRACT_USDT_ROW_IDS,
  validateTakeProfitStopLossOnSubmit
} from './tradeDialogHelpers'
import { createEmptySpotAccountInfoPanelData } from './types'
import { useContractAmountUnit } from './useContractAmountUnit'
import { useContractBidAskEstimates } from './useContractBidAskEstimates'

interface UseContractTradeFormOptions {
  getCanFetchPreOrder: () => boolean
  getCredentialId: () => string
  getDisplaySymbol: () => string
  getMinTradeNum: () => string
  getMinTradeUsdt: () => string
  getPriceStep: () => string
  getPricePrecision: () => number
  getQuantityPrecision: () => number
  getSelectedSymbolMeta: () => Pick<
    SelectOption,
    'baseVsTokenId' | 'minTradeNum' | 'minTradeUsdt' | 'minLever' | 'maxLever' | 'openCostUpRatio' | 'feeRateUpRatio' | 'symbolType' | 'deliveryTime'
  > | null
  getTradePasswordToken: () => Promise<string>
  getRequiresTradePassword: () => boolean
  getSymbol: () => string
  isActive: () => boolean
  onSuccess: (payload: TradeDialogSuccessPayload) => void
  openOrderConfirm: (snapshot: ContractOrderConfirmSnapshot) => Promise<boolean>
}

export function useContractTradeForm(options: UseContractTradeFormOptions) {
  const { emitFuturesLeverageUpdated } = useFuturesLeverageUpdatedBus()
  const form = ref(createContractFormState())
  const tradeStore = useTradeStore()
  const contractInfo = ref<TradeDialogContractInfo | null>(null)
  const preOrderLoading = ref(false)
  const submitLoading = ref(false)
  const marginModeLoading = ref(false)
  const marginModeLocked = ref(false)
  const leverageInfo = ref<FuturesLeverageInfo | null>(null)
  const leverageInfoReady = ref(false)
  const accountLeverage = ref('1')
  const accountLongLeverage = ref('1')
  const accountShortLeverage = ref('1')
  const accountLongLeveragePercent = ref(1)
  const accountShortLeveragePercent = ref(1)
  const amountInputRenderKey = ref(0)
  const hasManualAmountInput = ref(false)
  const syncingLeverage = ref(false)
  const syncingLeveragePercent = ref(false)
  const activeTradeSide = ref<'long' | 'short'>('long')
  const maxOpenAvailableData = ref<{
    maxBuyOpen: string | null
    maxSellOpen: string | null
    buyOpenCost: string | null
    sellOpenCost: string | null
  } | null>(null)
  const maxOpenAvailableLoading = ref(false)
  let skipNextPriceChangeSideEffect = false
  const shouldSyncPriceFromMarket = ref(false)
  let preOrderRequestId = 0
  let maxOpenAvailableRequestId = 0
  let marginModePositionRequestId = 0
  let leverageInfoRequestId = 0
  let applyingContractSymbolPreference = false

  function applyMarketPriceFromPreOrder() {
    const currentPrice = contractInfo.value?.currentPrice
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

  function setActiveTradeSide(side: 'long' | 'short') {
    activeTradeSide.value = side
    if (form.value.marginMode === 'isolated') {
      const nextLeverage = side === 'long' ? accountLongLeverage.value : accountShortLeverage.value
      form.value.leverage = nextLeverage
      form.value.leveragePercent = Number(nextLeverage)
    }
  }

  function truncateQuantity(value: Parameters<typeof truncateTradeDialogValue>[0]) {
    return truncateTradeDialogValue(value, options.getQuantityPrecision())
  }

  function truncatePrice(value: Parameters<typeof truncateTradeDialogValue>[0]) {
    return truncateTradeDialogValue(value, options.getPricePrecision())
  }

  const contractPositions = computed(() => contractInfo.value?.positions ?? [])

  const contractUnrealizedPnl = computed(() =>
    sumContractPositionField(contractPositions.value, 'unrealizedPL')
  )

  const contractRealizedPnl = computed(() =>
    sumContractPositionField(contractPositions.value, 'achievedProfits')
  )

  const maintenanceMarginRateDisplay = computed(() => {
    const rate = contractInfo.value?.maintenanceMarginRate
    if (!rate)
      return '--'

    return formatRate(rate)
  })

  const longPosition = computed<TradeDialogContractPosition | null>(() =>
    contractInfo.value?.positions.find(item => item.holdSide === 'long') ?? null
  )

  const shortPosition = computed<TradeDialogContractPosition | null>(() =>
    contractInfo.value?.positions.find(item => item.holdSide === 'short') ?? null
  )

  const symbolLeverageRange = computed(() =>
    resolveTradeDialogLeverageRange(
      options.getSelectedSymbolMeta()?.minLever,
      options.getSelectedSymbolMeta()?.maxLever
    )
  )

  const contractLeverageMarks = computed(() =>
    buildTradeDialogLeverageMarks(
      symbolLeverageRange.value.minLever,
      symbolLeverageRange.value.maxLever,
      contractInfo.value?.maintenanceMarginTiers.map(item => item.leverage) ?? []
    )
  )

  function clampFormLeverage(value: Parameters<typeof clampTradeDialogLeverage>[0]) {
    return clampTradeDialogLeverage(value, symbolLeverageRange.value)
  }

  function formatSymbolMaxLever(meta: ReturnType<UseContractTradeFormOptions['getSelectedSymbolMeta']>) {
    return meta?.maxLever ? `${meta.maxLever}x` : '--'
  }

  type OpenSide = 'long' | 'short'

  function getFormLeverageValue() {
    if (!form.value.leverage)
      return null

    const clamped = clampFormLeverage(form.value.leverage)
    return clamped || null
  }

  const maxOpenLongQty = computed(() => {
    if (form.value.positionMode !== 'open')
      return null

    const qty = maxOpenAvailableData.value?.maxBuyOpen
    if (!qty || $b(qty).lte(0))
      return null

    return truncateQuantity(qty)
  })

  const maxOpenShortQty = computed(() => {
    if (form.value.positionMode !== 'open')
      return null

    const qty = maxOpenAvailableData.value?.maxSellOpen
    if (!qty || $b(qty).lte(0))
      return null

    return truncateQuantity(qty)
  })

  function getMaxOpenQuantityBn(side: OpenSide) {
    const quantity = side === 'long' ? maxOpenLongQty.value : maxOpenShortQty.value
    if (!quantity || $b(quantity).lte(0))
      return null

    return $b(quantity)
  }

  function getRawMaxOpenQuantity(side: OpenSide) {
    const quantity = side === 'long'
      ? maxOpenAvailableData.value?.maxBuyOpen
      : maxOpenAvailableData.value?.maxSellOpen

    if (!quantity || $b(quantity).lte(0))
      return null

    return quantity
  }

  function formatMaxOpenQuantity(side: OpenSide) {
    if (maxOpenAvailableLoading.value)
      return '--'

    const quantity = getRawMaxOpenQuantity(side)
    if (!quantity)
      return '--'

    return formatTradeNumber(quantity)
  }

  function resolveMaxOpenSidePrices() {
    const currentPrice = contractInfo.value?.currentPrice ?? ''
    const resolvedMarketPrice = currentPrice && $b(currentPrice).gt(0) ? currentPrice : ''
    const buyPrice = form.value.orderPriceType === 'limit' && form.value.price && $b(form.value.price).gt(0)
      ? form.value.price
      : resolvedMarketPrice

    return {
      buyPrice,
      sellPrice: resolvedMarketPrice
    }
  }

  function formatMaxOpenCost(side: OpenSide) {
    if (maxOpenAvailableLoading.value)
      return '--'

    const cost = side === 'long'
      ? maxOpenAvailableData.value?.buyOpenCost
      : maxOpenAvailableData.value?.sellOpenCost

    if (!cost || $b(cost).lte(0))
      return '--'

    return formatTradeNumber(truncateTradeDialogValue(cost, options.getPricePrecision()))
  }

  function formatMaxOpenValue(side: OpenSide) {
    const quantity = side === 'long' ? maxOpenLongQty.value : maxOpenShortQty.value
    if (!quantity || $b(quantity).lte(0))
      return '--'

    const value = convertContractQuantityToValue(
      quantity,
      getReferencePrice(),
      options.getPricePrecision()
    )
    if (!value || $b(value).lte(0))
      return '--'

    return formatTradeNumber(value)
  }

  function formatMaxOpenDisplay(side: OpenSide) {
    if (form.value.positionMode !== 'open')
      return '--'

    const unit = form.value.amountUnit

    if (unit === 'cost')
      return formatMaxOpenCost(side)

    if (unit === 'value')
      return formatMaxOpenValue(side)

    return formatMaxOpenQuantity(side)
  }

  const maxOpenActionDisplayUnit = computed(() => {
    if (form.value.positionMode !== 'open')
      return options.getDisplaySymbol()

    if (form.value.amountUnit === 'quantity')
      return options.getDisplaySymbol()

    return TRADE_DIALOG_MARGIN_COIN
  })

  function convertCloseableQuantityToDimension(quantity: string) {
    if (!quantity || $b(quantity).lte(0))
      return ''

    if (form.value.amountUnit === 'cost') {
      return convertContractQuantityToCost(
        quantity,
        getReferencePrice(),
        getContractEstimateFeeRate(),
        options.getPricePrecision()
      ) || ''
    }

    if (form.value.amountUnit === 'value') {
      return convertContractQuantityToValue(
        quantity,
        getReferencePrice(),
        options.getPricePrecision()
      ) || ''
    }

    return quantity
  }

  function getMaxOpenRawValue(side: OpenSide) {
    if (form.value.positionMode === 'close') {
      const quantity = side === 'long'
        ? longPosition.value?.available ?? ''
        : shortPosition.value?.available ?? ''

      return convertCloseableQuantityToDimension(quantity)
    }

    const unit = form.value.amountUnit

    if (unit === 'cost') {
      if (maxOpenAvailableLoading.value)
        return ''

      const cost = side === 'long'
        ? maxOpenAvailableData.value?.buyOpenCost
        : maxOpenAvailableData.value?.sellOpenCost

      return cost && $b(cost).gt(0) ? cost : ''
    }

    if (unit === 'value') {
      const quantity = side === 'long' ? maxOpenLongQty.value : maxOpenShortQty.value
      if (!quantity || $b(quantity).lte(0))
        return ''

      return convertContractQuantityToValue(
        quantity,
        getReferencePrice(),
        options.getPricePrecision()
      ) || ''
    }

    const quantity = side === 'long' ? maxOpenLongQty.value : maxOpenShortQty.value
    return quantity && $b(quantity).gt(0) ? quantity : ''
  }

  function getMaxOpenRawValueBn(side: OpenSide) {
    const value = getMaxOpenRawValue(side)
    if (!value || $b(value).lte(0))
      return null

    return $b(value)
  }

  /** 骞充粨姣斾緥鍩烘暟锛氭寜鍙钩澶氾紙涓绘寜閽钩澶氾級锛涙棤澶氫粨鏃剁敤鍙钩绌? */
  function getClosePercentBase() {
    const longAvailable = $b(longPosition.value?.available ?? 0)
    if (longAvailable.gt(0))
      return longAvailable

    const shortAvailable = $b(shortPosition.value?.available ?? 0)
    if (shortAvailable.gt(0))
      return shortAvailable

    return null
  }

  const actionTexts = computed(() => {
    const isOpen = form.value.positionMode === 'open'

    return {
      primary: isOpen ? $t('user.tradeDialogOpenLong') : $t('user.tradeDialogCloseLong'),
      secondary: isOpen ? $t('user.tradeDialogOpenShort') : $t('user.tradeDialogCloseShort'),
      primaryTip: isOpen ? $t('user.tradeDialogCanOpenLong') : $t('user.tradeDialogCanCloseLong'),
      secondaryTip: isOpen ? $t('user.tradeDialogCanOpenShort') : $t('user.tradeDialogCanCloseShort'),
      primaryDirection: isOpen ? 'long' as const : 'closeLong' as const,
      secondaryDirection: isOpen ? 'short' as const : 'closeShort' as const
    }
  })

  const primaryActionAmount = computed(() => {
    if (form.value.positionMode === 'open')
      return formatMaxOpenDisplay('long')

    return formatTradeNumber(longPosition.value?.available)
  })

  const secondaryActionAmount = computed(() => {
    if (form.value.positionMode === 'open')
      return formatMaxOpenDisplay('short')

    return formatTradeNumber(shortPosition.value?.available)
  })

  function getReferencePrice() {
    return form.value.orderPriceType === 'limit'
      ? form.value.price
      : contractInfo.value?.currentPrice ?? ''
  }

  const referencePrice = computed(() => getReferencePrice())

  function getContractEstimateFeeRate() {
    return resolveContractEstimateFeeRate(form.value.orderPriceType, contractInfo.value)
  }

  function getMaxPercentBaseForDirection(direction: ContractSubmitDirection) {
    if (form.value.positionMode === 'close') {
      if (direction === 'closeLong')
        return getMaxOpenRawValue('long')

      return getMaxOpenRawValue('short')
    }

    if (direction === 'long')
      return getMaxOpenRawValue('long')

    return getMaxOpenRawValue('short')
  }

  function getMaxPercentBaseForPreview() {
    const maxAmount = getMaxContractAmount()
    return maxAmount?.toString() ?? ''
  }

  function resolveSubmitQuantityForDirection(direction: ContractSubmitDirection) {
    return resolveContractSubmitQuantity({
      amountUnit: form.value.amountUnit,
      amountInputMode: form.value.amountInputMode,
      percent: form.value.percent,
      maxPercentBase: form.value.amountInputMode === 'percent'
        ? getMaxPercentBaseForDirection(direction)
        : '',
      quantity: form.value.amount,
      contractCost: form.value.contractCost,
      contractValue: form.value.contractValue,
      referencePrice: getReferencePrice(),
      currentPrice: contractInfo.value?.currentPrice ?? '',
      leverage: form.value.leverage,
      feeRate: getContractEstimateFeeRate(),
      openCostUpRatio: options.getSelectedSymbolMeta()?.openCostUpRatio,
      feeRateUpRatio: options.getSelectedSymbolMeta()?.feeRateUpRatio,
      quantityPrecision: options.getQuantityPrecision(),
      pricePrecision: options.getPricePrecision()
    })
  }

  function getPreviewSubmitQuantity() {
    return resolveContractSubmitQuantity({
      amountUnit: form.value.amountUnit,
      amountInputMode: form.value.amountInputMode,
      percent: form.value.percent,
      maxPercentBase: form.value.amountInputMode === 'percent'
        ? getMaxPercentBaseForPreview()
        : '',
      quantity: form.value.amount,
      contractCost: form.value.contractCost,
      contractValue: form.value.contractValue,
      referencePrice: getReferencePrice(),
      currentPrice: contractInfo.value?.currentPrice ?? '',
      leverage: form.value.leverage,
      feeRate: getContractEstimateFeeRate(),
      openCostUpRatio: options.getSelectedSymbolMeta()?.openCostUpRatio,
      feeRateUpRatio: options.getSelectedSymbolMeta()?.feeRateUpRatio,
      quantityPrecision: options.getQuantityPrecision(),
      pricePrecision: options.getPricePrecision()
    })
  }

  function getPreviewContractValue() {
    if (form.value.amountUnit !== 'value')
      return form.value.contractValue

    if (form.value.amountInputMode !== 'percent')
      return form.value.contractValue

    return convertContractPercentToQuantity(
      form.value.percent,
      getMaxPercentBaseForPreview(),
      options.getPricePrecision()
    )
  }

  function getActiveDimensionRawValue() {
    if (form.value.amountInputMode === 'percent')
      return form.value.percent ? String(form.value.percent) : ''

    if (form.value.amountUnit === 'cost')
      return form.value.contractCost

    if (form.value.amountUnit === 'value')
      return form.value.contractValue

    return form.value.amount
  }

  function clearAmountFields() {
    form.value.amount = ''
    form.value.contractCost = ''
    form.value.contractValue = ''
    form.value.percent = 0
    form.value.amountInputMode = 'manual'
    hasManualAmountInput.value = false
    amountInputRenderKey.value += 1
  }

  function resolvePreferenceLeverageText(leverage?: string | null) {
    const clamped = clampFormLeverage(leverage || '1')
      || symbolLeverageRange.value.minLever

    return String(clamped)
  }

  function applyContractSymbolPreference(symbol = options.getSymbol()) {
    applyingContractSymbolPreference = true

    try {
      const preference = tradeStore.getContractSymbolPreference(symbol)
      const amountUnit = preference?.contractAmountUnit ?? 'value'
      const marginMode = preference?.marginMode ?? 'cross'
      const leverage = resolvePreferenceLeverageText(preference?.leverage)

      if (form.value.amountUnit !== amountUnit) {
        form.value.amountUnit = amountUnit
        clearAmountFields()
      }

      form.value.marginMode = marginMode
      form.value.leverage = leverage
      form.value.leveragePercent = Number(leverage)
    } finally {
      void nextTick(() => {
        applyingContractSymbolPreference = false
      })
    }
  }

  function applyPositionMarginMode(marginMode: MarginMode) {
    applyingContractSymbolPreference = true
    form.value.marginMode = marginMode
    void nextTick(() => {
      applyingContractSymbolPreference = false
    })
  }

  async function syncMarginModeFromPositions() {
    const requestId = ++marginModePositionRequestId
    const credentialId = options.getCredentialId()
    const vsTokenId = options.getSelectedSymbolMeta()?.baseVsTokenId

    if (!options.isActive() || !options.getCanFetchPreOrder() || !credentialId || !vsTokenId) {
      marginModeLocked.value = false
      marginModeLoading.value = false
      return
    }

    marginModeLoading.value = true
    marginModeLocked.value = false

    try {
      const positions = await api_getFuturesPositionsByToken({
        credentialId,
        vsTokenId,
        productType: TRADE_DIALOG_FUTURES_PRODUCT_TYPE
      })
      if (requestId !== marginModePositionRequestId)
        return

      const positionMarginMode = positions[0]?.marginMode
      if (!positionMarginMode) {
        applyContractSymbolPreference()
        return
      }

      applyPositionMarginMode(positionMarginMode === 'crossed' ? 'cross' : 'isolated')
      marginModeLocked.value = true
    } catch {
      if (requestId === marginModePositionRequestId)
        marginModeLocked.value = false
    } finally {
      if (requestId === marginModePositionRequestId)
        marginModeLoading.value = false
    }
  }

  const marginModeEditable = computed(() =>
    !marginModeLocked.value
  )

  const isIsolatedHedgeLeverage = computed(() =>
    form.value.marginMode === 'isolated'
  )

  function normalizeAccountLeverage(value: number | null | undefined) {
    const clamped = clampFormLeverage(value || 1)
    return String(clamped || 1)
  }

  function applyLeverageInfo(info: FuturesLeverageInfo | null) {
    leverageInfo.value = info
    accountLeverage.value = normalizeAccountLeverage(info?.leverage)
    accountLongLeverage.value = normalizeAccountLeverage(info?.longLeverage)
    accountShortLeverage.value = normalizeAccountLeverage(info?.shortLeverage)
    accountLongLeveragePercent.value = Number(accountLongLeverage.value)
    accountShortLeveragePercent.value = Number(accountShortLeverage.value)

    const nextLeverage = isIsolatedHedgeLeverage.value
      ? activeTradeSide.value === 'long' ? accountLongLeverage.value : accountShortLeverage.value
      : accountLeverage.value
    form.value.leverage = nextLeverage
    form.value.leveragePercent = Number(nextLeverage)
  }

  function invalidateMaxOpenAvailable() {
    maxOpenAvailableRequestId += 1
    maxOpenAvailableData.value = null
    maxOpenAvailableLoading.value = false
  }

  async function fetchLeverageInfo() {
    const requestId = ++leverageInfoRequestId
    leverageInfoReady.value = false
    invalidateMaxOpenAvailable()

    const credentialId = options.getCredentialId()
    const symbol = options.getSymbol()
    if (!options.isActive() || !options.getCanFetchPreOrder() || !credentialId || !symbol) {
      applyLeverageInfo(null)
      return
    }

    try {
      const info = await api_getFuturesLeverageInfo({
        credentialId,
        symbol,
        productType: TRADE_DIALOG_FUTURES_PRODUCT_TYPE,
        marginMode: form.value.marginMode === 'cross' ? 'crossed' : 'isolated',
        marginCoin: TRADE_DIALOG_MARGIN_COIN
      })
      if (requestId !== leverageInfoRequestId)
        return

      applyLeverageInfo(info)
    } catch {
      if (requestId === leverageInfoRequestId)
        applyLeverageInfo(null)
    } finally {
      if (requestId === leverageInfoRequestId)
        leverageInfoReady.value = true
    }
  }

  const {
    amountDisplayUnit,
    amountInputLabel,
    amountInputPrecision,
    amountInputStep,
    amountPercentDisplayValue,
    displayAmount,
    handlePercentDisplayClick
  } = useContractAmountUnit({
    getQuantity: () => form.value.amount,
    setQuantity: value => {
      form.value.amount = value
    },
    getCost: () => form.value.contractCost,
    setCost: value => {
      form.value.contractCost = value
    },
    getValue: () => form.value.contractValue,
    setValue: value => {
      form.value.contractValue = value
    },
    getAmountUnit: () => form.value.amountUnit,
    getAmountInputMode: () => form.value.amountInputMode,
    getPercent: () => form.value.percent,
    setPercent: value => {
      form.value.percent = value
    },
    setAmountInputMode: mode => {
      form.value.amountInputMode = mode
    },
    setHasManualAmountInput: value => {
      hasManualAmountInput.value = value
    },
    getDisplaySymbol: options.getDisplaySymbol,
    getQuantityPrecision: options.getQuantityPrecision,
    getPricePrecision: options.getPricePrecision
  })

  const estimatedMarginValue = computed(() => {
    const price = getReferencePrice()
    const previewQuantity = getPreviewSubmitQuantity()

    if (!price || !previewQuantity || !form.value.leverage || $b(form.value.leverage).lte(0))
      return '--'

    return formatTradeNumber(
      truncatePrice($b(price)
        .times(previewQuantity)
        .div(form.value.leverage))
    )
  })

  const availableMarginDisplay = computed(() => {
    const availableMargin = contractInfo.value?.availableMargin
    if (!availableMargin || $b(availableMargin).isNaN())
      return '--'

    return $b(availableMargin).toPrice()
  })

  const availableMarginUnit = computed(() =>
    contractInfo.value?.quoteCoin || TRADE_DIALOG_QUOTE_SYMBOL
  )

  const liquidationPriceDisplay = computed(() => {
    const price = resolveContractLiquidationPriceBySide(
      longPosition.value,
      shortPosition.value,
      activeTradeSide.value
    )
    return price ? $b(price).toPrice() : '--'
  })

  const { bidAskEstimateRows } = useContractBidAskEstimates({
    getCurrentPrice: () => contractInfo.value?.currentPrice ?? '',
    getOrderPriceType: () => form.value.orderPriceType,
    getLimitPrice: () => form.value.price,
    getPreviewQuantity: getPreviewSubmitQuantity,
    getContractValue: getPreviewContractValue,
    getAmountUnit: () => form.value.amountUnit,
    getContractInfo: () => contractInfo.value,
    getSelectedSymbolMeta: options.getSelectedSymbolMeta,
    getSymbol: options.getSymbol,
    getCredentialId: options.getCredentialId,
    getDisplaySymbol: options.getDisplaySymbol,
    getLeverage: () => form.value.leverage,
    getPricePrecision: options.getPricePrecision,
    getQuantityPrecision: options.getQuantityPrecision,
    getLongLiquidationPrice: () => longPosition.value?.liquidationPrice ?? '',
    getShortLiquidationPrice: () => shortPosition.value?.liquidationPrice ?? '',
    getPositionMode: () => form.value.positionMode
  })

  type ContractUsdtRowId = typeof TRADE_DIALOG_CONTRACT_USDT_ROW_IDS[number]

  function getContractUsdtRowLabel(id: ContractUsdtRowId) {
    const labelKeyMap: Record<ContractUsdtRowId, string> = {
      equity: 'user.tradeDialogEquity',
      walletBalance: 'user.tradeDialogWalletBalance',
      available: 'mock.available',
      unrealizedPnl: 'user.tradeDialogUnrealizedPnl',
      realizedPnl: 'user.tradeDialogRealizedPnl',
      fundLeverage: 'user.tradeDialogFundLeverage',
      occupied: 'user.tradeDialogOccupied',
      frozen: 'user.tradeDialogFrozen'
    }

    return $t(labelKeyMap[id])
  }

  const contractUsdtPlaceholderRows = computed<ContractAccountInfoRow[]>(() =>
    TRADE_DIALOG_CONTRACT_USDT_ROW_IDS.map(id => ({
      label: getContractUsdtRowLabel(id),
      value: '--'
    }))
  )

  const contractAccountInfoPanelData = computed<ContractAccountInfoPanelData>(() => {
    const symbolMeta = options.getSelectedSymbolMeta()
    const displaySymbol = options.getDisplaySymbol()
    const availableMargin = contractInfo.value?.availableMargin
      ? $b(contractInfo.value.availableMargin).toPrice()
      : '--'
    const unrealizedPnl = contractUnrealizedPnl.value
    const realizedPnl = contractRealizedPnl.value

    const usdtRows = contractUsdtPlaceholderRows.value.map((row, index) => {
      const rowId = TRADE_DIALOG_CONTRACT_USDT_ROW_IDS[index]

      if (rowId === 'available')
        return { ...row, value: availableMargin }

      if (rowId === 'unrealizedPnl') {
        return {
          ...row,
          value: unrealizedPnl !== null
            ? formatSignedTradeDialogAssetPnl(unrealizedPnl.toString())
            : row.value
        }
      }

      if (rowId === 'realizedPnl') {
        return {
          ...row,
          value: realizedPnl !== null
            ? formatSignedTradeDialogAssetPnl(realizedPnl.toString())
            : row.value
        }
      }

      return row
    })

    const contractInfoRows: ContractAccountInfoRow[] = [
      { label: $t('user.tradeDialogExpiryDate'), value: formatTradeDialogContractExpiryDate(symbolMeta) },
      {
        label: $t('user.tradeDialogMaxLeverage'),
        value: formatSymbolMaxLever(symbolMeta)
      },
      {
        label: $t('user.tradeDialogMinOrderAmount'),
        value: symbolMeta?.minTradeNum
          ? `${formatTradeNumber(symbolMeta.minTradeNum)} ${displaySymbol}`
          : '--'
      },
      {
        label: $t('user.tradeDialogMinOrderValue'),
        value: symbolMeta?.minTradeUsdt
          ? `${formatTradeNumber(symbolMeta.minTradeUsdt)} ${TRADE_DIALOG_MARGIN_COIN}`
          : '--'
      }
    ]

    return {
      estimatedMargin: estimatedMarginValue.value,
      maintenanceMarginRate: maintenanceMarginRateDisplay.value,
      maintenanceMargin: '--',
      liquidationPrice: liquidationPriceDisplay.value,
      availableMargin,
      usdtRows,
      contractInfoRows
    }
  })

  function clear() {
    form.value = createContractFormState()
    amountInputRenderKey.value += 1
    applyContractSymbolPreference()
    contractInfo.value = null
    maxOpenAvailableData.value = null
    maxOpenAvailableLoading.value = false
    preOrderLoading.value = false
    submitLoading.value = false
    hasManualAmountInput.value = false
    activeTradeSide.value = 'long'
  }

  function resetPercentSelection() {
    clearAmountFields()
  }

  function assignExternalPrice(price: string) {
    skipNextPriceChangeSideEffect = true
    form.value.price = price ? truncatePrice(price) : ''
  }

  function getMaxContractAmount() {
    if (form.value.positionMode === 'close') {
      const closeBase = getClosePercentBase()
      if (!closeBase || closeBase.lte(0))
        return null

      if (form.value.amountUnit === 'quantity')
        return closeBase

      const dimensionValue = convertCloseableQuantityToDimension(closeBase.toString())
      if (!dimensionValue || $b(dimensionValue).lte(0))
        return null

      return $b(dimensionValue)
    }

    const longMax = getMaxOpenRawValueBn('long')
    const shortMax = getMaxOpenRawValueBn('short')
    if (!longMax && !shortMax)
      return null

    if (!longMax)
      return shortMax

    if (!shortMax)
      return longMax

    return longMax.lte(shortMax) ? longMax : shortMax
  }

  function applyActiveDimensionRangeOnBlur() {
    if (form.value.amountInputMode === 'percent')
      return

    const unit = form.value.amountUnit

    if (unit === 'cost' || unit === 'value') {
      const fieldValue = unit === 'cost' ? form.value.contractCost : form.value.contractValue
      const rangeResult = applyTradeDialogInputRangeOnBlur(fieldValue, {
        precision: options.getPricePrecision()
      })

      if (unit === 'cost')
        form.value.contractCost = rangeResult.value
      else
        form.value.contractValue = rangeResult.value

      return
    }

    const rangeResult = applyTradeDialogInputRangeOnBlur(form.value.amount, {
      precision: options.getQuantityPrecision()
    })

    form.value.amount = rangeResult.value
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

  function handlePercentScaleChange() {
    form.value.amount = ''
    form.value.contractCost = ''
    form.value.contractValue = ''
    hasManualAmountInput.value = false

    if (!form.value.percent) {
      clearAmountFields()
      return
    }

    form.value.amountInputMode = 'percent'
  }

  function handleAmountUnitChange(unit: ContractAmountUnit) {
    if (form.value.amountUnit === unit)
      return

    form.value.amountUnit = unit
    if (!applyingContractSymbolPreference)
      tradeStore.setContractAmountUnit(options.getSymbol(), unit)

    resetPercentSelection()
  }

  function syncPercentFromAmountOnBlur() {
    if (form.value.amountInputMode === 'percent')
      return

    applyActiveDimensionRangeOnBlur()
  }

  function resolveTakeProfitStopLossSide(direction: ContractSubmitDirection) {
    if (direction === 'long' || direction === 'closeLong')
      return 'long' as const

    return 'short' as const
  }

  async function buildContractOrderConfirmSnapshot(
    direction: ContractSubmitDirection,
    submitQuantity: string
  ): Promise<ContractOrderConfirmSnapshot> {
    const referencePrice = getReferencePrice()
    const currentPrice = contractInfo.value?.currentPrice ?? ''
    const takeProfitStopLoss = form.value.takeProfitStopLoss

    const liquidationResult = await resolveContractConfirmLiquidationDisplayAsync({
      direction,
      positionMode: form.value.positionMode,
      longPosition: longPosition.value,
      shortPosition: shortPosition.value,
      submitQuantity,
      orderPriceType: form.value.orderPriceType,
      orderPrice: form.value.price,
      currentPrice,
      referencePrice,
      leverage: form.value.leverage,
      pricePrecision: options.getPricePrecision(),
      symbol: options.getSymbol(),
      credentialId: options.getCredentialId()
    })

    return {
      direction,
      displaySymbol: options.getDisplaySymbol(),
      symbol: options.getSymbol(),
      marginMode: form.value.marginMode,
      leverage: form.value.leverage,
      orderPriceType: form.value.orderPriceType,
      orderPrice: form.value.price,
      currentPrice,
      estimatedMargin: estimatedMarginValue.value,
      amountUnit: form.value.amountUnit,
      amountInputMode: form.value.amountInputMode,
      inputCost: form.value.contractCost,
      inputValue: form.value.contractValue,
      inputPercent: form.value.percent,
      submitQuantity,
      estimatedFee: formatContractConfirmEstimatedFeeDisplay({
        orderPriceType: form.value.orderPriceType,
        orderPrice: form.value.price,
        currentPrice,
        submitQuantity,
        contractInfo: contractInfo.value
      }),
      takeProfitStopLossEnabled: takeProfitStopLoss.enabled && form.value.positionMode === 'open',
      takeProfitTriggerPriceDisplay: formatTakeProfitStopLossConfirmPriceDisplay(
        takeProfitStopLoss.takeProfitTriggerPrice,
        TRADE_DIALOG_QUOTE_SYMBOL
      ),
      stopLossTriggerPriceDisplay: formatTakeProfitStopLossConfirmPriceDisplay(
        takeProfitStopLoss.stopLossTriggerPrice,
        TRADE_DIALOG_QUOTE_SYMBOL
      ),
      liquidationPrice: liquidationResult.displayPrice,
      liquidationPriceTooltip: liquidationResult.tooltip || void 0
    }
  }

  function validateTakeProfitStopLoss(direction: ContractSubmitDirection) {
    if (form.value.positionMode === 'close')
      return true

    const fields = form.value.takeProfitStopLoss
    const result = validateTakeProfitStopLossOnSubmit({
      enabled: fields.enabled,
      side: resolveTakeProfitStopLossSide(direction),
      referencePrice: getReferencePrice(),
      takeProfitTriggerPrice: fields.takeProfitTriggerPrice,
      stopLossTriggerPrice: fields.stopLossTriggerPrice
    })

    if (result === true)
      return true

    MessagePlugin.error(result.message).then()
    return false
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

  function resolveOrderNotionalUsdt(direction: ContractSubmitDirection) {
    const referencePrice = getReferencePrice()
    const submitQuantity = resolveSubmitQuantityForDirection(direction)
    const referencePriceBn = $b(referencePrice)
    const submitQuantityBn = $b(submitQuantity)
    if (
      !referencePrice
      || !submitQuantity
      || referencePriceBn.isNaN()
      || submitQuantityBn.isNaN()
      || referencePriceBn.lte(0)
      || submitQuantityBn.lte(0)
    ) {
      return ''
    }

    return referencePriceBn.times(submitQuantityBn).toString()
  }

  function validateMinTradeNum(direction: ContractSubmitDirection) {
    const minTradeNum = options.getMinTradeNum()
    const minTradeNumBn = $b(minTradeNum)
    if (!minTradeNum || minTradeNumBn.isNaN() || minTradeNumBn.lte(0))
      return true

    const submitQuantity = resolveSubmitQuantityForDirection(direction)
    const submitQuantityBn = $b(submitQuantity)
    if (!submitQuantity || submitQuantityBn.isNaN() || submitQuantityBn.lte(0))
      return true

    if (submitQuantityBn.gte(minTradeNumBn))
      return true

    MessagePlugin.error(
      `${$t('user.tradeDialogMinOrderAmount')}: ${formatTradeNumber(minTradeNum)} ${options.getDisplaySymbol()}`
    ).then()
    return false
  }

  function validateMinTradeUsdt(direction: ContractSubmitDirection) {
    const minTradeUsdt = options.getMinTradeUsdt()
    const minTradeUsdtBn = $b(minTradeUsdt)
    if (!minTradeUsdt || minTradeUsdtBn.isNaN() || minTradeUsdtBn.lte(0))
      return true

    const orderNotionalUsdt = resolveOrderNotionalUsdt(direction)
    const orderNotionalUsdtBn = $b(orderNotionalUsdt)
    if (!orderNotionalUsdt || orderNotionalUsdtBn.isNaN() || orderNotionalUsdtBn.lte(0))
      return true

    if (orderNotionalUsdtBn.gte(minTradeUsdtBn))
      return true

    MessagePlugin.error(
      `${$t('user.tradeDialogMinOrderValue')}: ${formatTradeNumber(minTradeUsdt)} ${TRADE_DIALOG_MARGIN_COIN}`
    ).then()
    return false
  }

  function validateEnteredSubmitQuantity(direction: ContractSubmitDirection) {
    if (!hasManualAmountInput.value && !form.value.percent)
      return true

    const submitQuantity = resolveSubmitQuantityForDirection(direction)
    const submitQuantityBn = $b(submitQuantity)
    if (submitQuantity && !submitQuantityBn.isNaN() && submitQuantityBn.gt(0))
      return true

    MessagePlugin.error($t('user.tradeDialogBelowMinOrderValue')).then()
    return false
  }

  function validate(direction: ContractSubmitDirection) {
    if (!form.value.leverage) {
      MessagePlugin.error($t('user.tradeDialogLeverageRequired')).then()
      return false
    }

    if (!validateMinPrice())
      return false

    if (!validateEnteredSubmitQuantity(direction))
      return false

    if (!getActiveDimensionRawValue()) {
      MessagePlugin.error($t('user.tradeDialogAmountRequired')).then()
      return false
    }

    if (!validateMinTradeNum(direction) || !validateMinTradeUsdt(direction))
      return false

    return validateTakeProfitStopLoss(direction)
  }

  async function fetchMaxOpenAvailable() {
    if (
      form.value.positionMode !== 'open'
      || !options.isActive()
      || !options.getSymbol()
      || !options.getCanFetchPreOrder()
      || !options.getCredentialId()
      || !leverageInfoReady.value
    ) {
      maxOpenAvailableData.value = null
      maxOpenAvailableLoading.value = false
      return
    }

    if (isApiTradeIpForbidden())
      return

    const leverage = getFormLeverageValue()
    if (!leverage) {
      maxOpenAvailableData.value = null
      return
    }

    const { buyPrice, sellPrice } = resolveMaxOpenSidePrices()
    const orderType = form.value.orderPriceType
    if (orderType === 'limit') {
      if (!buyPrice || $b(buyPrice).lte(0))
        return

      if (!sellPrice || $b(sellPrice).lte(0))
        return
    }

    const requestId = ++maxOpenAvailableRequestId
    maxOpenAvailableLoading.value = true
    try {
      const baseParams = {
        symbol: options.getSymbol(),
        credentialId: options.getCredentialId() || void 0,
        productType: TRADE_DIALOG_FUTURES_PRODUCT_TYPE,
        marginCoin: TRADE_DIALOG_MARGIN_COIN,
        orderType,
        marginMode: form.value.marginMode === 'cross' ? 'crossed' : 'isolated',
        leverage,
        ...(orderType === 'limit' && buyPrice ? { buyPrice } : {}),
        ...(orderType === 'limit' && sellPrice ? { sellPrice } : {})
      }

      const response = await api_postFuturesMaxOpenAvailable(baseParams)
      if (requestId !== maxOpenAvailableRequestId)
        return

      let data = {
        maxBuyOpen: response.maxBuyOpen ?? null,
        maxSellOpen: response.maxSellOpen ?? null,
        buyOpenCost: response.buyOpenCost ?? null,
        sellOpenCost: response.sellOpenCost ?? null
      }

      const maxBuy = data.maxBuyOpen && $b(data.maxBuyOpen).gt(0) ? data.maxBuyOpen : ''
      const maxSell = data.maxSellOpen && $b(data.maxSellOpen).gt(0) ? data.maxSellOpen : ''
      const needCost = form.value.amountUnit === 'cost'
      const missingCost = !data.buyOpenCost || !data.sellOpenCost

      if (needCost && maxBuy && maxSell && missingCost) {
        const costResponse = await api_postFuturesMaxOpenAvailable({
          ...baseParams,
          buyDelegateCount: maxBuy,
          sellDelegateCount: maxSell
        })

        if (requestId !== maxOpenAvailableRequestId)
          return

        data = {
          ...data,
          buyOpenCost: costResponse.buyOpenCost ?? data.buyOpenCost,
          sellOpenCost: costResponse.sellOpenCost ?? data.sellOpenCost
        }
      }

      maxOpenAvailableData.value = data
    } catch {
      if (requestId !== maxOpenAvailableRequestId)
        return

      maxOpenAvailableData.value = null
    } finally {
      if (requestId === maxOpenAvailableRequestId)
        maxOpenAvailableLoading.value = false
    }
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
      const response = await api_getFuturesPreOrder({
        symbol,
        credentialId: options.getCredentialId() || void 0,
        productType: TRADE_DIALOG_FUTURES_PRODUCT_TYPE,
        marginCoin: TRADE_DIALOG_MARGIN_COIN
      })
      if (requestId !== preOrderRequestId)
        return

      contractInfo.value = normalizeFuturesPreOrder(response)

      if (TRADE_DIALOG_MAX_OPEN_DEBUG) {
        debugConsoleLog('\n========== futures/pre-order 鍘熷鏁版嵁 ==========')
        debugConsoleLog('  symbol:', symbol)
        debugConsoleLog('  availableMargin:', response.availableMargin)
        debugConsoleLog('  takerFeeRate:', response.takerFeeRate)
        debugConsoleLog('  makerFeeRate:', response.makerFeeRate)
        debugConsoleLog('  longPositionValue:', response.longPositionValue)
        debugConsoleLog('  shortPositionValue:', response.shortPositionValue)
        debugConsoleLog('  longPendingOpenOrderValue:', response.longPendingOpenOrderValue)
        debugConsoleLog('  shortPendingOpenOrderValue:', response.shortPendingOpenOrderValue)
        debugConsoleLog('  maintenanceMarginTiers:', response.maintenanceMarginTiers)
        debugConsoleLog('  currentPrice:', response.currentPrice)
        debugConsoleLog('  marketTicker:', response.marketTicker)
        debugConsoleLog('  normalized contractInfo:', contractInfo.value)
        debugConsoleLog('================================================\n')
      }

      applyMarketPriceFromPreOrder()
    } finally {
      if (requestId === preOrderRequestId)
        preOrderLoading.value = false
    }
  }

  async function refreshPreOrder(force = false) {
    await fetchPreOrder(force)
    await fetchMaxOpenAvailable()
  }

  async function confirmLeverageSetting(payload: LeverageAdjustPayload) {
    const credentialId = options.getCredentialId()
    const symbol = options.getSymbol()
    if (!symbol || (!payload.leverage && !payload.longLeverage && !payload.shortLeverage))
      return false

    const tradePasswordToken = await options.getTradePasswordToken()
    if (options.getRequiresTradePassword() && !tradePasswordToken)
      return false

    const marginMode = form.value.marginMode === 'cross' ? 'crossed' : 'isolated'
    const leveragePayload = marginMode === 'isolated'
      ? 'longLeverage' in payload
        ? {
            longLeverage: payload.longLeverage,
            shortLeverage: payload.shortLeverage
          }
        : null
      : 'leverage' in payload
        ? { leverage: payload.leverage }
        : null
    if (!leveragePayload)
      return false

    try {
      const result = await api_setFuturesLeverage({
        credentialId: credentialId || void 0,
        symbol,
        productType: TRADE_DIALOG_FUTURES_PRODUCT_TYPE,
        marginMode,
        marginCoin: TRADE_DIALOG_MARGIN_COIN,
        ...leveragePayload,
        tradePasswordToken: tradePasswordToken || void 0
      })
      applyLeverageInfo(result)
      emitFuturesLeverageUpdated({
        credentialId,
        symbol
      })
      return true
    } catch {
      return false
    }
  }

  async function submit(direction: ContractSubmitDirection) {
    setActiveTradeSide(resolveContractHoldSideFromDirection(direction))

    if (submitLoading.value || !validate(direction))
      return

    const submitQuantity = resolveSubmitQuantityForDirection(direction)
    if (!submitQuantity || $b(submitQuantity).lte(0)) {
      MessagePlugin.error($t('user.tradeDialogAmountRequired')).then()
      return
    }

    const snapshot = await buildContractOrderConfirmSnapshot(direction, submitQuantity)
    const confirmed = await options.openOrderConfirm(snapshot)
    if (!confirmed)
      return

    try {
      submitLoading.value = true
      const tradePasswordToken = await options.getTradePasswordToken()
      if (options.getRequiresTradePassword() && !tradePasswordToken)
        return

      const result = await api_placeFuturesOrder(buildFuturesPlacePayload(
        form.value,
        {
          symbol: options.getSymbol(),
          credentialId: options.getCredentialId(),
          minLever: options.getSelectedSymbolMeta()?.minLever,
          maxLever: options.getSelectedSymbolMeta()?.maxLever
        },
        direction,
        submitQuantity,
        tradePasswordToken || void 0
      ))

      options.onSuccess(resolveSuccessPayload(result, direction))
    } finally {
      submitLoading.value = false
    }
  }

  function resolveSuccessPayload(result: PlaceOrderResult, direction: ContractSubmitDirection): TradeDialogSuccessPayload {
    return {
      mode: 'contract',
      orderId: result.orderId,
      status: result.status,
      symbol: options.getSymbol(),
      credentialId: options.getCredentialId(),
      direction
    }
  }

  function getSpotAccountInfo() {
    return createEmptySpotAccountInfoPanelData()
  }

  function getContractAccountInfo() {
    return contractAccountInfoPanelData.value
  }

  function getContractAccountAssetContext() {
    return {
      activeTradeSide: activeTradeSide.value,
      maintenanceMarginRate: contractInfo.value?.maintenanceMarginRate ?? null,
      positions: contractPositions.value
    }
  }

  function getAccountInfoLoading() {
    return preOrderLoading.value
  }

  watch(
    [
      () => options.getSymbol(),
      symbolLeverageRange
    ],
    ([symbol]) => {
      if (!symbol)
        return

      applyContractSymbolPreference(symbol)
    },
    { immediate: true, deep: true }
  )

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
      () => options.getCanFetchPreOrder(),
      () => options.getSelectedSymbolMeta()?.baseVsTokenId,
      () => form.value.marginMode
    ],
    ([isActive, symbol, credentialId, canFetchPreOrder], oldValues) => {
      const [
        oldActive,
        oldSymbol,
        oldCredentialId
      ] = oldValues ?? []

      if (!isActive || !symbol || !canFetchPreOrder || !credentialId) {
        if (!symbol || !canFetchPreOrder || !credentialId) {
          contractInfo.value = null
          maxOpenAvailableData.value = null
          preOrderLoading.value = false
        }
        return
      }

      if (oldActive && (symbol !== oldSymbol || credentialId !== oldCredentialId)) {
        resetPercentSelection()
        contractInfo.value = null
        activeTradeSide.value = 'long'
        shouldSyncPriceFromMarket.value = true
      }

      void fetchPreOrder()
    },
    { immediate: true }
  )

  watch(
    [
      () => options.isActive(),
      () => options.getSymbol(),
      () => options.getCredentialId(),
      () => options.getCanFetchPreOrder(),
      () => options.getSelectedSymbolMeta()?.baseVsTokenId
    ],
    () => {
      void syncMarginModeFromPositions()
    },
    { immediate: true }
  )

  watch(
    [
      () => options.isActive(),
      () => options.getSymbol(),
      () => options.getCredentialId(),
      () => options.getCanFetchPreOrder(),
      () => form.value.marginMode
    ],
    () => {
      void fetchLeverageInfo()
    },
    { immediate: true }
  )

  watch(() => form.value.leveragePercent, value => {
    if (syncingLeverage.value)
      return

    syncingLeveragePercent.value = true
    const clamped = clampFormLeverage(value || 0)
    if (value && clamped !== value)
      form.value.leveragePercent = clamped

    form.value.leverage = clamped ? String(clamped) : ''
    syncingLeveragePercent.value = false
  })

  watch(() => form.value.leverage, value => {
    if (syncingLeveragePercent.value)
      return

    syncingLeverage.value = true
    if (!value) {
      form.value.leveragePercent = 0
    } else {
      const clamped = clampFormLeverage(value)
      const clampedText = String(clamped)
      if (clampedText !== value)
        form.value.leverage = clampedText

      form.value.leveragePercent = clamped
    }
    syncingLeverage.value = false
  })

  watch(() => form.value.marginMode, (mode, prevMode) => {
    if (prevMode === void 0 || mode === prevMode || applyingContractSymbolPreference)
      return

    tradeStore.setContractMarginMode(options.getSymbol(), mode)
  })

  watch(() => form.value.leverage, (value, prevValue) => {
    if (prevValue === void 0 || value === prevValue || applyingContractSymbolPreference)
      return

    tradeStore.setContractLeverage(options.getSymbol(), value)
  })

  watch(() => form.value.orderPriceType, value => {
    if (value === 'market') {
      assignExternalPrice(contractInfo.value?.currentPrice ?? '')
      return
    }

    if (!form.value.price && contractInfo.value?.currentPrice) {
      assignExternalPrice(contractInfo.value.currentPrice)
    }
  })

  watch(() => contractInfo.value?.currentPrice, value => {
    if (!value)
      return

    applyMarketPriceFromPreOrder()
  })

  watch(() => form.value.price, (price, prevPrice) => {
    if (skipNextPriceChangeSideEffect) {
      skipNextPriceChangeSideEffect = false
      return
    }

    if (form.value.orderPriceType !== 'limit' || price === prevPrice)
      return

    resetPercentSelection()
  })

  watch(() => contractInfo.value?.positions?.[0]?.leverage, value => {
    if (!form.value.leverage && value)
      form.value.leverage = String(clampFormLeverage(value))
  })

  watch(symbolLeverageRange, range => {
    if (!form.value.leverage && !form.value.leveragePercent)
      return

    if (form.value.leverage) {
      const clamped = clampFormLeverage(form.value.leverage)
      if (clamped)
        form.value.leverage = String(clamped)
    }

    if (form.value.leveragePercent) {
      const clampedPercent = clampFormLeverage(form.value.leveragePercent)
      if (clampedPercent !== form.value.leveragePercent)
        form.value.leveragePercent = clampedPercent
    }
  }, { deep: true })

  watch(
    [
      () => options.isActive(),
      () => options.getSymbol(),
      () => options.getCredentialId(),
      () => options.getCanFetchPreOrder(),
      () => form.value.positionMode,
      () => form.value.amountUnit,
      () => form.value.orderPriceType,
      () => form.value.price,
      () => form.value.marginMode,
      () => form.value.leverage,
      () => leverageInfoReady.value,
      () => contractInfo.value?.currentPrice
    ],
    () => {
      void fetchMaxOpenAvailable()
    },
    { immediate: true }
  )

  watch(() => form.value.positionMode, (mode, prevMode) => {
    if (prevMode === void 0 || mode === prevMode)
      return

    resetPercentSelection()

    if (mode === 'close')
      form.value.takeProfitStopLoss.enabled = false

    activeTradeSide.value = 'long'
  })

  return {
    actionTexts,
    amountDisplayUnit,
    amountInputRenderKey,
    amountInputLabel,
    amountInputPrecision,
    amountInputStep,
    amountPercentDisplayValue,
    availableMarginDisplay,
    availableMarginUnit,
    bidAskEstimateRows,
    clear,
    contractAccountInfoPanelData,
    contractLeverageMarks,
    accountLeverage,
    accountLongLeverage,
    accountLongLeveragePercent,
    accountShortLeverage,
    accountShortLeveragePercent,
    confirmLeverageSetting,
    displayAmount,
    form,
    getSpotAccountInfo,
    getContractAccountInfo,
    getContractAccountAssetContext,
    getAccountInfoLoading,
    maxOpenActionDisplayUnit,
    marginModeEditable,
    marginModeLoading,
    isIsolatedHedgeLeverage,
    preOrderLoading,
    primaryActionAmount,
    secondaryActionAmount,
    referencePrice,
    submit,
    submitLoading,
    handlePercentScaleChange,
    handleAmountUnitChange,
    handlePriceBlur,
    handlePercentDisplayClick,
    syncPercentFromAmountOnBlur,
    refreshPreOrder: () => refreshPreOrder(true),
    refreshContractMarginMode: syncMarginModeFromPositions,
    setActiveTradeSide
  }
}
