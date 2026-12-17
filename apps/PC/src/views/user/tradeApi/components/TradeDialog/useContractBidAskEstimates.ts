import type { ContractAmountUnit, OrderPriceType, SelectOption, TradeDialogContractInfo } from './types'
import { useDebounceFn } from '@vueuse/core'
import { TRADE_DIALOG_MARGIN_COIN, truncateTradeDialogValue } from './config'
import {
  computeContractCostPrice,
  CONTRACT_COST_MAX_PRICE_DEVIATION_RATIO,
  convertContractQuantityToValue,
  convertContractValueToQuantity,
  debugConsoleLog,
  fetchContractEstimatedLiqPrice,
  formatTradeNumber,
  isContractCostPriceWithinDeviation,
  resolveContractEstimateFeeRate
} from './tradeDialogHelpers'

export interface ContractBidAskEstimateRow {
  label: string
  bidValue: string
  askValue: string
  unit?: string
}

const CONTRACT_LIQ_PRICE_DEBOUNCE_MS = 500

interface UseContractBidAskEstimatesOptions {
  getCurrentPrice: () => string
  getOrderPriceType: () => OrderPriceType
  getLimitPrice: () => string
  getPreviewQuantity: () => string
  getContractValue: () => string
  getAmountUnit: () => ContractAmountUnit
  getContractInfo: () => TradeDialogContractInfo | null
  getSelectedSymbolMeta: () => Pick<SelectOption, 'openCostUpRatio' | 'feeRateUpRatio'> | null
  getSymbol: () => string
  getCredentialId: () => string
  getDisplaySymbol: () => string
  getLeverage: () => string
  getPricePrecision: () => number
  getQuantityPrecision: () => number
  getLongLiquidationPrice: () => string
  getShortLiquidationPrice: () => string
  getPositionMode: () => 'open' | 'close'
}

/** 绿色（多/买）：限价单用委托价，否则回退市价；红色（空/卖）：始终用市价 */
function resolveEstimateSidePrices(
  orderPriceType: OrderPriceType,
  limitPrice: string,
  marketPrice: string
) {
  const resolvedMarketPrice = marketPrice && $b(marketPrice).gt(0) ? marketPrice : ''

  const greenPrice = orderPriceType === 'limit' && limitPrice && $b(limitPrice).gt(0)
    ? limitPrice
    : resolvedMarketPrice

  return {
    green: greenPrice,
    red: resolvedMarketPrice
  }
}

function formatEstimateValue(
  value: string,
  precision: number
) {
  if (!value || value === '--')
    return '--'

  if ($b(value).lte(0))
    return '--'

  return formatTradeNumber(truncateTradeDialogValue(value, precision))
}

function formatEstimateQuantity(quantity: string, quantityPrecision: number) {
  if (!quantity || $b(quantity).lte(0))
    return '--'

  return formatTradeNumber(truncateTradeDialogValue(quantity, quantityPrecision))
}

function resolveEstimateSideQuantity(
  amountUnit: ContractAmountUnit,
  previewQuantity: string,
  contractValue: string,
  sidePrice: string,
  quantityPrecision: number
) {
  if (amountUnit !== 'value')
    return previewQuantity

  return convertContractValueToQuantity(contractValue, sidePrice, quantityPrecision)
}

function formatContractCostEstimate(
  price: string,
  quantity: string,
  currentPrice: string,
  leverage: string,
  feeRate: string,
  openCostUpRatio: string | undefined,
  feeRateUpRatio: string | undefined,
  pricePrecision: number,
  debugLabel: string
) {
  const cost = computeContractCost({
    price,
    quantity,
    currentPrice,
    leverage,
    feeRate,
    openCostUpRatio,
    feeRateUpRatio,
    pricePrecision,
    debugLabel
  })
  if (!cost)
    return '--'

  return formatEstimateValue(cost, pricePrecision)
}

function normalizeEstimateRatio(ratio?: string) {
  if (!ratio || $b(ratio).isNaN() || $b(ratio).lt(0))
    return '0'

  return ratio
}

function normalizeEstimateFeeRate(feeRate?: string) {
  if (!feeRate)
    return '0'

  return feeRate
}

export function isContractUnitCostPriceWithinDeviation(price: string, currentPrice: string) {
  return isContractCostPriceWithinDeviation(price, currentPrice)
}

export function computeContractCost(options: {
  price: string
  quantity: string
  currentPrice: string
  leverage: string
  feeRate: string
  openCostUpRatio?: string
  feeRateUpRatio?: string
  pricePrecision: number
  debugLabel?: string
}) {
  const priceBn = $b(options.price)
  const quantityBn = $b(options.quantity)
  const currentPriceBn = $b(options.currentPrice)
  const feeRate = normalizeEstimateFeeRate(options.feeRate)
  const feeRateBn = $b(feeRate)
  const priceDeviationRatio = priceBn.isNaN() || currentPriceBn.isNaN() || currentPriceBn.lte(0)
    ? ''
    : priceBn.minus(currentPriceBn).abs().div(currentPriceBn).toString()
  const openCostUpRatio = normalizeEstimateRatio(options.openCostUpRatio)
  const feeRateUpRatio = normalizeEstimateRatio(options.feeRateUpRatio)
  let blockedReason = ''
  if (!isContractUnitCostPriceWithinDeviation(options.price, options.currentPrice)) {
    blockedReason = '价格为空、无效、非正数，或与 currentPrice 偏离超过 50%'
  } else if (!options.quantity || quantityBn.isNaN() || quantityBn.lte(0)) {
    blockedReason = '数量为空、无效或非正数'
  } else if (!options.leverage || $b(options.leverage).isNaN() || $b(options.leverage).lte(0)) {
    blockedReason = '杠杆为空、无效或非正数'
  } else if (feeRateBn.isNaN() || feeRateBn.lt(0)) {
    blockedReason = '手续费率无效或为负数'
  }

  if (blockedReason) {
    printContractUnitCostDebug({
      ...options,
      feeRate,
      openCostUpRatio,
      feeRateUpRatio,
      priceDeviationRatio,
      blockedReason,
      result: ''
    })
    return ''
  }

  const unitCostPrice = computeContractCostPrice({
    price: options.price,
    currentPrice: options.currentPrice,
    leverage: options.leverage,
    feeRate,
    openCostUpRatio: options.openCostUpRatio,
    feeRateUpRatio: options.feeRateUpRatio
  })
  if (!unitCostPrice) {
    printContractUnitCostDebug({
      ...options,
      feeRate,
      openCostUpRatio,
      feeRateUpRatio,
      priceDeviationRatio,
      blockedReason: '成本价无法计算',
      result: ''
    })
    return ''
  }

  const leverageBn = $b(options.leverage)
  const openCostUpRatioBn = $b(openCostUpRatio)
  const feeRateUpRatioBn = $b(feeRateUpRatio)
  const marginRate = $b(1).plus(openCostUpRatioBn).div(leverageBn)
  const feeRateWithBuffer = feeRateBn.times($b(1).plus(feeRateUpRatioBn))
  const result = truncateTradeDialogValue($b(unitCostPrice).times(quantityBn), options.pricePrecision)

  printContractUnitCostDebug({
    ...options,
    feeRate,
    openCostUpRatio,
    feeRateUpRatio,
    priceDeviationRatio,
    marginRate: marginRate.toString(),
    feeRateWithBuffer: feeRateWithBuffer.toString(),
    unitCostPrice,
    result
  })

  return result
}

function printContractUnitCostDebug(payload: {
  debugLabel?: string
  price: string
  quantity: string
  currentPrice: string
  leverage: string
  feeRate: string
  openCostUpRatio?: string
  feeRateUpRatio?: string
  pricePrecision: number
  priceDeviationRatio: string
  marginRate?: string
  feeRateWithBuffer?: string
  unitCostPrice?: string
  blockedReason?: string
  result: string
}) {
  debugConsoleLog(`\n========== 合约预估成本计算${payload.debugLabel ? `（${payload.debugLabel}）` : ''} ==========`)
  debugConsoleLog('[输入]')
  debugConsoleLog('  价格 price:', payload.price || '(空)')
  debugConsoleLog('  数量 quantity:', payload.quantity || '(空)')
  debugConsoleLog('  当前价 currentPrice:', payload.currentPrice || '(空)')
  debugConsoleLog('  价格偏离比例 abs(price-currentPrice)/currentPrice:', payload.priceDeviationRatio || '(未计算)')
  debugConsoleLog('  最大允许偏离比例:', CONTRACT_COST_MAX_PRICE_DEVIATION_RATIO)
  debugConsoleLog('  杠杆倍数 leverage:', payload.leverage || '(空)')
  debugConsoleLog('  手续费率 feeRate:', payload.feeRate || '(空)')
  debugConsoleLog('  价格上浮比例 openCostUpRatio:', payload.openCostUpRatio ?? '0')
  debugConsoleLog('  手续费上浮比例 feeRateUpRatio:', payload.feeRateUpRatio ?? '0')
  debugConsoleLog('  价格精度 pricePrecision:', payload.pricePrecision)
  debugConsoleLog('[公式]')
  debugConsoleLog('  成本价 = price × (((1 + openCostUpRatio) / leverage) + (feeRate × (1 + feeRateUpRatio)))')
  debugConsoleLog('  成本 = quantity × 成本价')
  debugConsoleLog('  ((1 + openCostUpRatio) / leverage):', payload.marginRate || '(未计算)')
  debugConsoleLog('  feeRate × (1 + feeRateUpRatio):', payload.feeRateWithBuffer || '(未计算)')
  debugConsoleLog('  成本价 unitCostPrice:', payload.unitCostPrice || '(未计算)')
  if (payload.blockedReason)
    debugConsoleLog('  阻断原因:', payload.blockedReason)
  debugConsoleLog('[结果]')
  debugConsoleLog('  成本 cost:', payload.result || '--')
  debugConsoleLog('==========================================\n')
}

export function useContractBidAskEstimates(options: UseContractBidAskEstimatesOptions) {
  const bidEstimatedLiqPrice = ref('--')
  const askEstimatedLiqPrice = ref('--')
  let liqPriceRequestId = 0

  async function refreshEstimatedLiqPrice() {
    const requestId = ++liqPriceRequestId
    const positionMode = options.getPositionMode()
    const pricePrecision = options.getPricePrecision()

    if (positionMode !== 'open') {
      bidEstimatedLiqPrice.value = formatEstimateValue(options.getLongLiquidationPrice(), pricePrecision)
      askEstimatedLiqPrice.value = formatEstimateValue(options.getShortLiquidationPrice(), pricePrecision)
      return
    }

    const { green: greenPrice, red: redPrice } = resolveEstimateSidePrices(
      options.getOrderPriceType(),
      options.getLimitPrice(),
      options.getCurrentPrice()
    )
    const quantity = options.getPreviewQuantity()
    const amountUnit = options.getAmountUnit()
    const contractValue = options.getContractValue()
    const quantityPrecision = options.getQuantityPrecision()
    const greenQuantity = resolveEstimateSideQuantity(
      amountUnit,
      quantity,
      contractValue,
      greenPrice,
      quantityPrecision
    )
    const redQuantity = resolveEstimateSideQuantity(
      amountUnit,
      quantity,
      contractValue,
      redPrice,
      quantityPrecision
    )

    bidEstimatedLiqPrice.value = '--'
    askEstimatedLiqPrice.value = '--'

    const [bidResult, askResult] = await Promise.allSettled([
      fetchContractEstimatedLiqPrice({
        symbol: options.getSymbol(),
        credentialId: options.getCredentialId(),
        posSide: 'long',
        orderType: options.getOrderPriceType(),
        openAmount: greenQuantity,
        openPrice: options.getOrderPriceType() === 'limit' ? greenPrice : void 0
      }),
      fetchContractEstimatedLiqPrice({
        symbol: options.getSymbol(),
        credentialId: options.getCredentialId(),
        posSide: 'short',
        orderType: options.getOrderPriceType(),
        openAmount: redQuantity,
        openPrice: options.getOrderPriceType() === 'limit' ? redPrice : void 0
      })
    ])

    if (requestId !== liqPriceRequestId)
      return

    const bidValue = bidResult.status === 'fulfilled' ? bidResult.value : null
    const askValue = askResult.status === 'fulfilled' ? askResult.value : null
    if (bidValue?.supported === false || askValue?.supported === false)
      return

    bidEstimatedLiqPrice.value = bidValue?.displayPrice || '--'
    askEstimatedLiqPrice.value = askValue?.displayPrice || '--'
  }

  const refreshEstimatedLiqPriceDebounced = useDebounceFn(() => {
    refreshEstimatedLiqPrice().catch(error => {
      if (liqPriceRequestId <= 0)
        return
      console.error(error)
    })
  }, CONTRACT_LIQ_PRICE_DEBOUNCE_MS)

  watch(
    [
      () => options.getPositionMode(),
      () => options.getCurrentPrice(),
      () => options.getOrderPriceType(),
      () => options.getLimitPrice(),
      () => options.getPreviewQuantity(),
      () => options.getContractValue(),
      () => options.getAmountUnit(),
      () => options.getLeverage(),
      () => options.getSymbol(),
      () => options.getCredentialId(),
      () => options.getLongLiquidationPrice(),
      () => options.getShortLiquidationPrice()
    ],
    () => {
      refreshEstimatedLiqPriceDebounced()
    },
    { immediate: true }
  )

  const bidAskEstimateRows = computed<ContractBidAskEstimateRow[]>(() => {
    const { green: greenPrice, red: redPrice } = resolveEstimateSidePrices(
      options.getOrderPriceType(),
      options.getLimitPrice(),
      options.getCurrentPrice()
    )
    const quantity = options.getPreviewQuantity()
    const amountUnit = options.getAmountUnit()
    const pricePrecision = options.getPricePrecision()
    const quantityPrecision = options.getQuantityPrecision()
    const positionMode = options.getPositionMode()
    const displaySymbol = options.getDisplaySymbol() || 'BTC'
    const currentPrice = options.getCurrentPrice()
    const inputPrice = options.getLimitPrice()
    const contractValue = options.getContractValue()
    const selectedSymbolMeta = options.getSelectedSymbolMeta()
    const feeRate = resolveContractEstimateFeeRate(
      options.getOrderPriceType(),
      options.getContractInfo()
    )
    const greenQuantity = resolveEstimateSideQuantity(
      amountUnit,
      quantity,
      contractValue,
      greenPrice,
      quantityPrecision
    )
    const redQuantity = resolveEstimateSideQuantity(
      amountUnit,
      quantity,
      contractValue,
      redPrice,
      quantityPrecision
    )

    const rows: ContractBidAskEstimateRow[] = []

    if (amountUnit === 'quantity') {
      rows.push({
        label: $t('user.tradeDialogContractValue'),
        bidValue: formatEstimateValue(
          convertContractQuantityToValue(quantity, greenPrice, pricePrecision) || '',
          pricePrecision
        ),
        askValue: formatEstimateValue(
          convertContractQuantityToValue(quantity, redPrice, pricePrecision) || '',
          pricePrecision
        ),
        unit: TRADE_DIALOG_MARGIN_COIN
      })
    } else {
      rows.push({
        label: $t('user.tradeDialogContractQuantity'),
        bidValue: formatEstimateQuantity(greenQuantity, quantityPrecision),
        askValue: formatEstimateQuantity(redQuantity, quantityPrecision),
        unit: displaySymbol
      })
    }

    if (positionMode === 'open') {
      rows.push({
        label: $t('user.tradeDialogContractUnitCostLabel'),
        bidValue: formatContractCostEstimate(
          inputPrice,
          greenQuantity,
          currentPrice,
          options.getLeverage(),
          feeRate,
          selectedSymbolMeta?.openCostUpRatio,
          selectedSymbolMeta?.feeRateUpRatio,
          pricePrecision,
          '左侧绿色/用户输入价'
        ),
        askValue: formatContractCostEstimate(
          redPrice,
          redQuantity,
          currentPrice,
          options.getLeverage(),
          feeRate,
          selectedSymbolMeta?.openCostUpRatio,
          selectedSymbolMeta?.feeRateUpRatio,
          pricePrecision,
          '右侧红色/currentPrice'
        ),
        unit: TRADE_DIALOG_MARGIN_COIN
      })
    }

    rows.push({
      label: $t('user.tradeDialogLiquidationPrice'),
      bidValue: bidEstimatedLiqPrice.value,
      askValue: askEstimatedLiqPrice.value
    })

    return rows
  })

  return {
    bidAskEstimateRows
  }
}
