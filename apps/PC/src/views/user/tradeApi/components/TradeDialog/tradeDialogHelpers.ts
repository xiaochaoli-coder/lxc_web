import type { TradeFuturesSymbolItem, TradeMarketSymbolItem } from '@valulu/api/trade'
import type {
  TradeApiHoldingResult,
  TradeApiOverviewPageResult,
  TradeApiOverviewResult,
  TradePasswordVerifyResult
} from '@valulu/api/tradeApi'
import type {
  FuturesLiqPriceParams,
  FuturesMaintenanceMarginTier,
  FuturesPlaceOrderParams,
  FuturesPositionItem,
  FuturesPreOrderResult,
  SpotPlaceOrderParams,
  SpotPreOrderResult
} from '@valulu/api/tradeOrder'
import type { TakeProfitStopLossSide } from './takeProfitStopLossCalculator'
import type {
  ContractAccountInfoPanelData,
  ContractAmountInputMode,
  ContractAmountUnit,
  ContractFormState,
  ContractSubmitDirection,
  OrderPriceType,
  SelectOption,
  SpotAccountInfoPanelData,
  SpotFormState,
  SpotSubmitDirection,
  TakeProfitStopLossState,
  TradeDialogContractAccountAssetContext,
  TradeDialogContractInfo,
  TradeDialogContractPosition,
  TradeDialogLeverageRange,
  TradeDialogSpotInfo,
  TradeDialogSubmitContext
} from './types'
import { api_getFuturesLiqPrice } from '@valulu/api/tradeOrder'
import { AccountType, CredentialStatus } from '@valulu/enums'
import dayjs from 'dayjs'
import { $b, $t } from '@/utils'
import {
  computeTradeTotalFromQuantity,
  TRADE_DIALOG_FORCE,
  TRADE_DIALOG_FUTURES_PRODUCT_TYPE,
  TRADE_DIALOG_LEVERAGE_MARKS,
  TRADE_DIALOG_LEVERAGE_MAX,
  TRADE_DIALOG_LEVERAGE_MIN,
  TRADE_DIALOG_MARGIN_COIN,
  TRADE_DIALOG_MAX_OPEN_BUFFER,
  TRADE_DIALOG_MAX_OPEN_DEBUG,
  TRADE_DIALOG_QUOTE_SYMBOL,
  tradeAccountSettingConfig,
  truncateTradeDialogValue
} from './config'
import {
  isValidTpslReferencePrice,
  isValidTpslTriggerDirection,
  isValidTpslTriggerPrice
} from './takeProfitStopLossCalculator'

function mapTradeDialogSymbolOption(item: {
  symbol: string
  baseCoin: string
  baseVsTokenId?: number | null
  baseVsTokenSymbol: string | null
  quoteCoin: string
  minTradeUsdt: string | null
  minTradeAmount?: string | null
  pricePrecision?: number | null
  quantityPrecision?: number | null
}): SelectOption {
  const symbol = item.symbol.trim()

  return {
    label: item.baseVsTokenSymbol || item.baseCoin || symbol,
    value: symbol,
    baseCoin: item.baseCoin || void 0,
    baseVsTokenId: item.baseVsTokenId ?? void 0,
    quoteCoin: item.quoteCoin || void 0,
    minTradeUsdt: item.minTradeUsdt || void 0,
    minTradeAmount: item.minTradeAmount || void 0,
    pricePrecision: item.pricePrecision ?? void 0,
    quantityPrecision: item.quantityPrecision ?? void 0
  }
}

export function normalizeTradeDialogSymbolOptions(list: TradeMarketSymbolItem[]): SelectOption[] {
  return list
    .filter((item): item is TradeMarketSymbolItem & { symbol: string } =>
      typeof item.symbol === 'string' && item.symbol.trim().length > 0
    )
    .map(mapTradeDialogSymbolOption)
}

export function normalizeTradeDialogFuturesSymbolOptions(list: TradeFuturesSymbolItem[]): SelectOption[] {
  return list
    .filter((item): item is TradeFuturesSymbolItem & { symbol: string } =>
      typeof item.symbol === 'string' && item.symbol.trim().length > 0
    )
    .map(item => ({
      ...mapTradeDialogSymbolOption({
        ...item,
        minTradeAmount: item.minTradeNum
      }),
      minTradeNum: item.minTradeNum || void 0,
      minLever: item.minLever || void 0,
      maxLever: item.maxLever || void 0,
      openCostUpRatio: item.openCostUpRatio || void 0,
      feeRateUpRatio: item.feeRateUpRatio || void 0,
      priceEndStep: item.priceEndStep || void 0,
      sizeMultiplier: item.sizeMultiplier || void 0,
      symbolType: item.symbolType || void 0,
      deliveryTime: item.deliveryTime || void 0
    }))
}

export function formatTradeDialogContractExpiryDate(meta?: Pick<
  SelectOption,
  'symbolType' | 'deliveryTime'
> | null) {
  if (!meta?.symbolType)
    return '--'

  if (meta.symbolType === 'perpetual')
    return $t('user.tradeDialogPerpetual')

  if (meta.symbolType === 'delivery') {
    const deliveryTime = meta.deliveryTime?.trim()
    if (!deliveryTime)
      return '--'

    const timestamp = Number(deliveryTime)
    if (!Number.isFinite(timestamp))
      return '--'

    const date = dayjs(timestamp)
    if (!date.isValid())
      return '--'

    return date.format('YYYY-MM-DD HH:mm:ss')
  }

  return '--'
}

export function resolveTradeDialogPrecision(
  precision?: number | null,
  fallback = tradeAccountSettingConfig.precision
) {
  if (precision === null || precision === undefined || Number.isNaN(precision) || precision < 0)
    return fallback

  return Math.floor(precision)
}

export function buildTradeDialogStepFromPrecision(precision: number) {
  if (precision <= 0)
    return '1'

  return $b(1).div($b(10).pow(precision)).toFixed(precision)
}

export function resolveTradeDialogStep(
  step: string | null | undefined,
  precision: number
) {
  const stepText = step?.trim()
  if (stepText && $b(stepText).gt(0))
    return stepText

  return buildTradeDialogStepFromPrecision(precision)
}

export function formatTradeUsdEstimate(
  amount: Parameters<typeof $b>[0],
  price: Parameters<typeof $b>[0]
) {
  if (amount === void 0 || amount === null || amount === '' || !price)
    return '--'

  const estimateBn = $b(amount).times(price)
  if (estimateBn.isNaN() || estimateBn.lte(0))
    return '--'

  return `≈$${estimateBn.toFormat(2)}`
}

export function findTradeCredentialById(
  list: TradeApiOverviewPageResult[],
  credentialId: string
) {
  if (!credentialId)
    return void 0

  return list.find(item => String(item.id) === String(credentialId))
}

export function isTransferSupportedCredential(credential?: TradeApiOverviewPageResult) {
  if (!credential)
    return false

  const accountType = credential.accountType?.trim().toUpperCase() ?? ''
  if (accountType === AccountType.UTA)
    return false

  if (!accountType || accountType === AccountType.UNKNOWN)
    return true

  return accountType === AccountType.CLASSIC
}

export function normalizeTradeCredentialOptions(list: TradeApiOverviewPageResult[]): SelectOption[] {
  return list
    .filter(item => item.id !== 'OTHER')
    .map(item => ({
      label: item.label || item.apiKeyMasked,
      value: item.id,
      disabled: item.status !== CredentialStatus.ACTIVE
    }))
}

export function resolveDefaultCredentialId(list: TradeApiOverviewPageResult[]): string {
  const defaultItem = list.find(item => item.id !== 'OTHER' && String(item.isDefault) === '1')
    ?? list.find(item => item.id !== 'OTHER' && item.status === CredentialStatus.ACTIVE)
    ?? list.find(item => item.id !== 'OTHER')

  return defaultItem?.id ?? ''
}

export function normalizeSpotPreOrder(data?: SpotPreOrderResult | null): TradeDialogSpotInfo | null {
  if (!data)
    return null

  return {
    currentPrice: data.currentPrice ?? '',
    availableUsdt: data.availableUsdt ?? '',
    holdingQty: data.holdingQty ?? '',
    makerFeeRate: data.makerFeeRate ?? '',
    takerFeeRate: data.takerFeeRate ?? ''
  }
}

export function normalizeFuturesPosition(data: FuturesPositionItem): TradeDialogContractPosition {
  return {
    symbol: data.symbol ?? '',
    holdSide: data.holdSide,
    total: data.total ?? '',
    available: data.available ?? '',
    unrealizedPL: data.unrealizedPL ?? '',
    markPrice: data.markPrice ?? '',
    liquidationPrice: data.liquidationPrice ?? '',
    leverage: data.leverage ?? 0,
    marginCoin: data.marginCoin ?? TRADE_DIALOG_MARGIN_COIN,
    breakEvenPrice: data.breakEvenPrice ?? '',
    achievedProfits: data.achievedProfits ?? '',
    totalPnl: data.totalPnl ?? '',
    totalFee: data.totalFee ?? '',
    deductedFee: data.deductedFee ?? ''
  }
}

export type ContractHoldSide = 'long' | 'short'

export function normalizeFuturesPreOrder(data?: FuturesPreOrderResult | null): TradeDialogContractInfo | null {
  if (!data)
    return null

  const ticker = data.marketTicker
  const currentPrice = ticker?.lastPrice ?? data.currentPrice ?? ''
  const bidPrice = ticker?.bidPrice ?? data.bidPrice ?? currentPrice
  const askPrice = ticker?.askPrice ?? data.askPrice ?? currentPrice

  return {
    currentPrice,
    quoteCoin: data.quoteCoin ?? TRADE_DIALOG_QUOTE_SYMBOL,
    bidPrice,
    askPrice,
    availableMargin: data.availableMargin ?? '',
    maintenanceMarginRate: data.maintenanceMarginRate ?? '',
    makerFeeRate: data.makerFeeRate ?? '',
    takerFeeRate: data.takerFeeRate ?? '',
    longPositionValue: data.longPositionValue ?? '0',
    shortPositionValue: data.shortPositionValue ?? '0',
    longPendingOpenOrderValue: data.longPendingOpenOrderValue ?? '0',
    shortPendingOpenOrderValue: data.shortPendingOpenOrderValue ?? '0',
    maintenanceMarginTiers: Array.isArray(data.maintenanceMarginTiers) ? data.maintenanceMarginTiers : [],
    positions: Array.isArray(data.positions) ? data.positions.map(normalizeFuturesPosition) : []
  }
}

/** 按用户杠杆匹配维持保证金档位：tier.leverage >= userLeverage 中取 leverage 最小的一档 */
export function resolveMaintenanceMarginTierByLeverage(
  tiers: FuturesMaintenanceMarginTier[],
  userLeverage: number
) {
  if (!tiers.length || !userLeverage || userLeverage <= 0)
    return null

  let matched: FuturesMaintenanceMarginTier | null = null

  for (const tier of tiers) {
    if (tier.leverage < userLeverage)
      continue

    if (!matched || tier.leverage < matched.leverage)
      matched = tier
  }

  return matched
}

export function getContractMaxOpenPrice(
  orderPriceType: OrderPriceType,
  side: ContractHoldSide,
  contractInfo: TradeDialogContractInfo | null,
  limitPrice: string
) {
  if (!contractInfo)
    return ''

  // if (orderPriceType === 'limit')
  //   return limitPrice

  if (side === 'long')
    return contractInfo.askPrice || contractInfo.currentPrice

  return contractInfo.bidPrice || contractInfo.currentPrice
}

/** 最大可开 M1：takerFeeRate 缺失或无效时按 0 计算 */
function resolveContractMaxOpenTakerFeeRate(takerFeeRate?: string | null) {
  if (!takerFeeRate || $b(takerFeeRate).isNaN() || $b(takerFeeRate).lt(0))
    return '0'

  return takerFeeRate
}

/** 最大可开 M1：availableMargin 缺失或无效时按 0 计算 */
function resolveContractMaxOpenAvailableMargin(availableMargin?: string | null) {
  const normalized = normalizeTradeAvailableBalance(availableMargin)
  if (!normalized || $b(normalized).isNaN() || $b(normalized).lt(0))
    return '0'

  return normalized
}

export function debugConsoleLog(...args: unknown[]) {
  if (!TRADE_DIALOG_MAX_OPEN_DEBUG)
    return

  // eslint-disable-next-line no-console -- 用户排查最大可开公式，需 console.log 完整字段
  console.log(...args)
}

function printContractMaxOpenFormulaLog(payload: {
  side: ContractHoldSide
  orderPriceType: OrderPriceType
  limitPrice: string
  leverage: number
  quantityPrecision: number
  openPrice: string
  availableMarginRaw: string
  availableMarginNormalized: string
  availableMargin: string
  takerFeeRateRaw: string
  takerFeeRate: string
  marginDetail: ReturnType<typeof computeContractMaxOpenMarginLimitDetail>['detail']
  tierDetail: ReturnType<typeof computeContractMaxOpenTierLimitDetail>['detail']
  M1: string | null
  M2PerOpenPrice: string | null
  minBeforeTruncate: string | null
  maxOpenQty: string | null
}) {
  const { side, marginDetail, tierDetail } = payload
  const label = side === 'long' ? '可开多' : '可开空'

  debugConsoleLog(`\n========== 最大${label} 公式计算 ==========`)
  debugConsoleLog('[输入]')
  debugConsoleLog('  订单类型 orderPriceType:', payload.orderPriceType)
  debugConsoleLog('  限价 limitPrice:', payload.limitPrice || '(空)')
  debugConsoleLog('  开仓价格 openPrice:', payload.openPrice || '(无效)')
  debugConsoleLog('  杠杆倍数 leverage:', payload.leverage)
  debugConsoleLog('  可用保证金 availableMargin (raw):', payload.availableMarginRaw || '(空)')
  debugConsoleLog('  可用保证金 availableMargin (normalized):', payload.availableMarginNormalized || '(无效)')
  debugConsoleLog('  可用保证金 availableMargin (用于M1):', payload.availableMargin)
  if (!payload.availableMarginNormalized)
    debugConsoleLog('  可用保证金说明: 缺失或无效，按 0 参与 M1 计算')
  debugConsoleLog('  Taker手续费率 takerFeeRate (raw):', payload.takerFeeRateRaw || '(缺失)')
  debugConsoleLog('  Taker手续费率 takerFeeRate (用于M1):', payload.takerFeeRate)
  if (!payload.takerFeeRateRaw)
    debugConsoleLog('  Taker手续费率说明: 缺失，按 0 参与 M1 计算')
  debugConsoleLog('  buffer:', TRADE_DIALOG_MAX_OPEN_BUFFER)
  debugConsoleLog('  数量精度 quantityPrecision:', payload.quantityPrecision)

  debugConsoleLog('\n[M1 保证金限制]')
  debugConsoleLog('  公式: 可用保证金 × (1-buffer) / (开仓价格/杠杆 + 开仓价格×2×Taker手续费率)')
  debugConsoleLog('  (1-buffer) bufferFactor:', marginDetail.bufferFactor || '(未计算)')
  debugConsoleLog('  开仓价格/杠杆 pricePerLeverage:', marginDetail.pricePerLeverage || '(未计算)')
  debugConsoleLog('  开仓价格×2×Taker费率 priceTimes2Fee:', marginDetail.priceTimes2Fee || '(未计算)')
  debugConsoleLog('  分母 denominator:', marginDetail.denominator || '(未计算)')
  debugConsoleLog('  M1 (数量):', payload.M1 ?? marginDetail.M1 ?? '(未计算)')
  if (marginDetail.blockedReason)
    debugConsoleLog('  M1 说明:', marginDetail.blockedReason)

  debugConsoleLog('\n[M2 档位限制]')
  debugConsoleLog('  公式: 档位maxValue - 方向持仓价值 - 方向挂单价值；再 ÷ 开仓价格')
  debugConsoleLog('  用户杠杆 userLeverage:', tierDetail.userLeverage)
  debugConsoleLog('  档位列表 maintenanceMarginTiers:', tierDetail.maintenanceMarginTiers)
  debugConsoleLog('  匹配档位 matchedTier:', tierDetail.matchedTier)
  debugConsoleLog('  档位持仓上限 tierMaxValue:', tierDetail.tierMaxValue ?? '(未匹配)')
  debugConsoleLog('  方向持仓价值 positionValue:', tierDetail.positionValue)
  debugConsoleLog('  方向挂单价值 pendingValue:', tierDetail.pendingValue)
  debugConsoleLog('  M2 名义剩余 (tierMaxValue - 持仓 - 挂单):', tierDetail.M2Nominal ?? '(未计算)')
  debugConsoleLog('  M2/openPrice (数量):', payload.M2PerOpenPrice ?? tierDetail.M2PerOpenPrice ?? '(未计算)')
  if (tierDetail.blockedReason)
    debugConsoleLog('  M2 说明:', tierDetail.blockedReason)

  debugConsoleLog('\n[结果]')
  debugConsoleLog('  公式: Min(M1, M2/openPrice)')
  debugConsoleLog('  M1:', payload.M1 ?? '(无)')
  debugConsoleLog('  M2/openPrice:', payload.M2PerOpenPrice ?? '(无)')
  debugConsoleLog('  Min 截断前 minBeforeTruncate:', payload.minBeforeTruncate ?? '(无)')
  debugConsoleLog('  最大可开数量 maxOpenQty:', payload.maxOpenQty ?? '--')
  debugConsoleLog('==========================================\n')
}

function computeContractMaxOpenMarginLimitDetail(
  availableMargin: string,
  openPrice: string,
  leverage: number,
  takerFeeRate: string
) {
  const marginBn = $b(availableMargin)
  const priceBn = $b(openPrice)
  const feeRateBn = $b(takerFeeRate)

  const detail = {
    availableMargin,
    openPrice,
    leverage,
    takerFeeRate,
    buffer: TRADE_DIALOG_MAX_OPEN_BUFFER,
    bufferFactor: '',
    pricePerLeverage: '',
    priceTimes2Fee: '',
    denominator: '',
    M1: null as string | null,
    blockedReason: '' as string
  }

  if (priceBn.lte(0) || !leverage || leverage <= 0) {
    detail.blockedReason = 'openPrice/leverage 无效'
    return { value: null, detail }
  }

  if (feeRateBn.isNaN() || feeRateBn.lt(0)) {
    detail.blockedReason = 'takerFeeRate 无效'
    return { value: null, detail }
  }

  const bufferFactor = $b(1).minus(TRADE_DIALOG_MAX_OPEN_BUFFER)
  const pricePerLeverage = priceBn.div(leverage)
  const priceTimes2Fee = priceBn.times(2).times(feeRateBn)
  const denominator = pricePerLeverage.plus(priceTimes2Fee)

  detail.bufferFactor = bufferFactor.toString()
  detail.pricePerLeverage = pricePerLeverage.toString()
  detail.priceTimes2Fee = priceTimes2Fee.toString()
  detail.denominator = denominator.toString()

  if (denominator.lte(0)) {
    detail.blockedReason = 'M1 分母 <= 0'
    return { value: null, detail }
  }

  const m1 = marginBn.times(bufferFactor).div(denominator)
  detail.M1 = m1.toString()
  return { value: m1, detail }
}

function computeContractMaxOpenTierLimitDetail(
  contractInfo: TradeDialogContractInfo,
  side: ContractHoldSide,
  leverage: number,
  openPrice: string
) {
  const tier = resolveMaintenanceMarginTierByLeverage(contractInfo.maintenanceMarginTiers, leverage)
  const positionValue = side === 'long'
    ? contractInfo.longPositionValue
    : contractInfo.shortPositionValue
  const pendingValue = side === 'long'
    ? contractInfo.longPendingOpenOrderValue
    : contractInfo.shortPendingOpenOrderValue

  const detail = {
    userLeverage: leverage,
    maintenanceMarginTiers: contractInfo.maintenanceMarginTiers,
    matchedTier: tier,
    tierMaxValue: tier?.maxValue ?? null,
    positionValue,
    pendingValue,
    M2Nominal: null as string | null,
    M2PerOpenPrice: null as string | null,
    blockedReason: '' as string
  }

  if (!tier?.maxValue) {
    detail.blockedReason = '未匹配到档位或 maxValue 为空'
    return { value: null, detail }
  }

  const remainingValue = $b(tier.maxValue).minus(positionValue).minus(pendingValue)
  detail.M2Nominal = remainingValue.toString()

  const priceBn = $b(openPrice)
  if (priceBn.lte(0)) {
    detail.blockedReason = 'openPrice 无效，无法计算 M2/openPrice'
    return { value: null, detail }
  }

  if (remainingValue.lte(0)) {
    detail.blockedReason = 'M2 名义剩余 <= 0'
    detail.M2PerOpenPrice = '0'
    return { value: $b(0), detail }
  }

  const m2PerPrice = remainingValue.div(priceBn)
  detail.M2PerOpenPrice = m2PerPrice.toString()
  return { value: m2PerPrice, detail }
}

function truncateContractMaxOpenQuantity(
  value: ReturnType<typeof $b>,
  quantityPrecision: number
) {
  if (value.lt(0))
    return null

  if (value.eq(0))
    return '0'

  const truncated = value.decimalPlaces(quantityPrecision, 1)
  if (truncated.lte(0))
    return '0'

  return truncated.toFixed(quantityPrecision).replace(/\.?0+$/, '')
}

export function computeContractMaxOpenQuantity(options: {
  side: ContractHoldSide
  contractInfo: TradeDialogContractInfo | null
  orderPriceType: OrderPriceType
  limitPrice: string
  leverage: number
  quantityPrecision: number
}) {
  const { side, contractInfo, orderPriceType, limitPrice, leverage, quantityPrecision } = options

  const openPrice = contractInfo
    ? getContractMaxOpenPrice(orderPriceType, side, contractInfo, limitPrice)
    : ''
  const availableMarginRaw = contractInfo?.availableMargin ?? ''
  const availableMarginNormalized = contractInfo ? normalizeTradeAvailableBalance(availableMarginRaw) : ''
  const availableMargin = contractInfo
    ? resolveContractMaxOpenAvailableMargin(availableMarginRaw)
    : '0'
  const takerFeeRateRaw = contractInfo?.takerFeeRate ?? ''
  const takerFeeRate = resolveContractMaxOpenTakerFeeRate(takerFeeRateRaw)

  const canComputeM1 = !!(
    openPrice
    && $b(openPrice).gt(0)
    && leverage > 0
  )

  const marginResult = canComputeM1
    ? computeContractMaxOpenMarginLimitDetail(availableMargin, openPrice, leverage, takerFeeRate)
    : {
        value: null,
        detail: {
          availableMargin,
          openPrice,
          leverage,
          takerFeeRate,
          buffer: TRADE_DIALOG_MAX_OPEN_BUFFER,
          bufferFactor: '',
          pricePerLeverage: '',
          priceTimes2Fee: '',
          denominator: '',
          M1: null,
          blockedReason: !contractInfo
            ? 'contractInfo 为空'
            : !openPrice || $b(openPrice).lte(0)
                ? 'openPrice 无效'
                : !leverage || leverage <= 0
                    ? 'leverage 无效'
                    : ''
        }
      }

  const tierResult = contractInfo && openPrice && $b(openPrice).gt(0) && leverage > 0
    ? computeContractMaxOpenTierLimitDetail(contractInfo, side, leverage, openPrice)
    : {
        value: null,
        detail: {
          userLeverage: leverage,
          maintenanceMarginTiers: contractInfo?.maintenanceMarginTiers ?? [],
          matchedTier: null,
          tierMaxValue: null,
          positionValue: side === 'long'
            ? contractInfo?.longPositionValue ?? ''
            : contractInfo?.shortPositionValue ?? '',
          pendingValue: side === 'long'
            ? contractInfo?.longPendingOpenOrderValue ?? ''
            : contractInfo?.shortPendingOpenOrderValue ?? '',
          M2Nominal: null,
          M2PerOpenPrice: null,
          blockedReason: !contractInfo
            ? 'contractInfo 为空'
            : !openPrice || $b(openPrice).lte(0)
                ? 'openPrice 无效'
                : !leverage || leverage <= 0
                    ? 'leverage 无效'
                    : '未匹配到档位或 maxValue 为空'
        }
      }

  const marginLimit = marginResult.value
  const tierLimit = tierResult.value

  let minBeforeTruncate: ReturnType<typeof $b> | null = null
  let maxOpenQty: string | null = null

  if (marginLimit && tierLimit) {
    minBeforeTruncate = marginLimit.lte(tierLimit) ? marginLimit : tierLimit
    maxOpenQty = truncateContractMaxOpenQuantity(minBeforeTruncate, quantityPrecision)
  } else if (marginLimit) {
    minBeforeTruncate = marginLimit
    maxOpenQty = truncateContractMaxOpenQuantity(marginLimit, quantityPrecision)
  } else if (tierLimit) {
    minBeforeTruncate = tierLimit
    maxOpenQty = truncateContractMaxOpenQuantity(tierLimit, quantityPrecision)
  }

  printContractMaxOpenFormulaLog({
    side,
    orderPriceType,
    limitPrice,
    leverage,
    quantityPrecision,
    openPrice,
    availableMarginRaw,
    availableMarginNormalized,
    availableMargin,
    takerFeeRateRaw,
    takerFeeRate,
    marginDetail: marginResult.detail,
    tierDetail: tierResult.detail,
    M1: marginLimit?.toString() ?? null,
    M2PerOpenPrice: tierLimit?.toString() ?? null,
    minBeforeTruncate: minBeforeTruncate?.toString() ?? null,
    maxOpenQty
  })

  return maxOpenQty
}

export function sumContractPositionField(
  positions: TradeDialogContractPosition[],
  field: 'unrealizedPL' | 'achievedProfits'
) {
  if (!positions.length)
    return null

  let hasValue = false
  const sum = positions.reduce((total, position) => {
    const value = position[field]
    if (!value)
      return total

    hasValue = true
    return total.plus($b(value))
  }, $b(0))

  return hasValue ? sum : null
}

/** 侧栏强平价：仅单向持仓取有仓一侧；双向持仓按当前操作方向（多/空）取 */
export function resolveContractLiquidationPriceBySide(
  longPosition: TradeDialogContractPosition | null | undefined,
  shortPosition: TradeDialogContractPosition | null | undefined,
  activeSide: ContractHoldSide
) {
  const longPrice = longPosition?.liquidationPrice
  const shortPrice = shortPosition?.liquidationPrice
  const hasLong = longPrice && $b(longPrice).gt(0)
  const hasShort = shortPrice && $b(shortPrice).gt(0)

  if (hasLong && hasShort)
    return activeSide === 'long' ? longPrice : shortPrice

  if (hasLong)
    return longPrice

  if (hasShort)
    return shortPrice

  return ''
}

export function resolveContractHoldSideFromDirection(direction: ContractSubmitDirection): ContractHoldSide {
  return direction === 'long' || direction === 'closeLong' ? 'long' : 'short'
}

export function resolveTradePasswordToken(result: TradePasswordVerifyResult): string {
  if (typeof result === 'string')
    return result

  if (typeof result?.tradePasswordToken === 'string')
    return result.tradePasswordToken

  if (typeof result?.token === 'string')
    return result.token

  return ''
}

export function resolveTradePasswordTokenExpiresAt(result: TradePasswordVerifyResult): number | null {
  if (typeof result === 'string')
    return null

  if (typeof result.expireAt === 'string' && result.expireAt) {
    const numericExpireAt = Number(result.expireAt)
    if (Number.isFinite(numericExpireAt))
      return numericExpireAt < 1e12 ? numericExpireAt * 1000 : numericExpireAt

    const parsedExpireAt = Date.parse(result.expireAt)
    if (Number.isFinite(parsedExpireAt))
      return parsedExpireAt
  }

  const expireSeconds = Number(result.expireSeconds ?? result.expireInSeconds)
  if (Number.isFinite(expireSeconds) && expireSeconds > 0)
    return Date.now() + expireSeconds * 1000

  return null
}

export function resolveSpotPresetTakeProfitStopLoss(takeProfitStopLoss: TakeProfitStopLossState) {
  if (!takeProfitStopLoss.enabled)
    return {}

  return {
    presetTakeProfitPrice: takeProfitStopLoss.takeProfitTriggerPrice || void 0,
    presetStopLossPrice: takeProfitStopLoss.stopLossTriggerPrice || void 0
  }
}

export function resolveFuturesPresetTakeProfitStopLoss(takeProfitStopLoss: TakeProfitStopLossState) {
  if (!takeProfitStopLoss.enabled)
    return {}

  return {
    presetStopSurplusPrice: takeProfitStopLoss.takeProfitTriggerPrice || void 0,
    presetStopLossPrice: takeProfitStopLoss.stopLossTriggerPrice || void 0
  }
}

export function buildSpotPlacePayload(
  form: SpotFormState,
  context: TradeDialogSubmitContext,
  direction: SpotSubmitDirection,
  tradePasswordToken?: string
): SpotPlaceOrderParams {
  const isLimit = form.orderPriceType === 'limit'
  const isMarketBuy = !isLimit && direction === 'buy'
  const size = isMarketBuy
    ? computeTradeTotalFromQuantity(
        context.referencePrice ?? '',
        form.amount,
        context.referencePricePrecision
      )
    : form.amount

  return {
    symbol: context.symbol || void 0,
    credentialId: context.credentialId || void 0,
    side: direction === 'buy' ? 1 : 2,
    orderType: isLimit ? 1 : 2,
    price: isLimit ? form.price : void 0,
    size,
    force: TRADE_DIALOG_FORCE,
    tradePasswordToken,
    ...resolveSpotPresetTakeProfitStopLoss(form.takeProfitStopLoss)
  }
}

export function buildFuturesPlacePayload(
  form: ContractFormState,
  context: TradeDialogSubmitContext,
  direction: ContractSubmitDirection,
  submitQuantity: string,
  tradePasswordToken?: string
): FuturesPlaceOrderParams {
  const isLimit = form.orderPriceType === 'limit'
  const leverageRange = resolveTradeDialogLeverageRange(context.minLever, context.maxLever)
  const leverage = form.leverage ? clampTradeDialogLeverage(form.leverage, leverageRange) : void 0

  return {
    symbol: context.symbol || void 0,
    credentialId: context.credentialId || void 0,
    side: direction === 'long' || direction === 'closeShort' ? 1 : 2,
    tradeSide: direction === 'long' || direction === 'short' ? 'open' : 'close',
    orderType: isLimit ? 1 : 2,
    price: isLimit ? form.price : void 0,
    size: submitQuantity,
    productType: TRADE_DIALOG_FUTURES_PRODUCT_TYPE,
    marginMode: form.marginMode === 'cross' ? 'crossed' : 'isolated',
    marginCoin: TRADE_DIALOG_MARGIN_COIN,
    leverage: leverage || void 0,
    force: TRADE_DIALOG_FORCE,
    tradePasswordToken,
    ...(form.positionMode === 'open'
      ? resolveFuturesPresetTakeProfitStopLoss(form.takeProfitStopLoss)
      : {})
  }
}

export function resolveBaseSymbol(optionList: SelectOption[], symbol: string): string {
  const option = optionList.find(item => item.value === symbol)
  return option?.label || symbol || 'BTC'
}

export function formatTradeNumber(value?: string | number | null) {
  if (value === void 0 || value === null || value === '')
    return '--'

  const valueBn = $b(value)
  if (valueBn.isNaN())
    return '--'

  const normalized = valueBn.decimalPlaces(4, 1).toFixed(4).replace(/\.?0+$/, '')
  return $b(normalized).toFormat()
}

/** 校验 pre-order 返回的可用余额：无效或非正数视为无可用（用于下单/进度条计算） */
export function normalizeTradeAvailableBalance(value?: string | number | null) {
  if (value === void 0 || value === null || value === '')
    return ''

  const balanceBn = $b(value)
  if (balanceBn.isNaN() || balanceBn.lte(0))
    return ''

  return balanceBn.toString()
}

/** 可用余额行展示：未拉取到 pre-order 为 --，已拉取但非正数为 0 */
export function formatTradeAvailableBalanceForRow(
  value: string | number | null | undefined,
  hasFetched: boolean
) {
  if (!hasFetched)
    return '--'

  if (value === void 0 || value === null || value === '')
    return '0'

  const balanceBn = $b(value)
  if (balanceBn.isNaN() || balanceBn.lte(0))
    return '0'

  return formatTradeNumber(balanceBn.toString())
}

export function hasPositiveTradeAvailableBalance(value?: string | number | null) {
  if (value === void 0 || value === null || value === '')
    return false

  const balanceBn = $b(value)
  return !balanceBn.isNaN() && balanceBn.gt(0)
}

export function formatTradeAvailableBalance(value?: string | number | null) {
  const normalized = normalizeTradeAvailableBalance(value)
  if (!normalized)
    return '--'

  return formatTradeNumber(normalized)
}

export function formatRate(value?: string | null) {
  if (!value)
    return '--'

  return `${$b(value).times(100).toFixed(2)}%`
}

export type { TakeProfitStopLossSide } from './takeProfitStopLossCalculator'

export interface ValidateTakeProfitStopLossOnSubmitParams {
  enabled: boolean
  side: TakeProfitStopLossSide
  referencePrice: string
  takeProfitTriggerPrice: string
  stopLossTriggerPrice: string
}

export function validateTakeProfitStopLossOnSubmit(
  params: ValidateTakeProfitStopLossOnSubmitParams
): true | { message: string } {
  if (!params.enabled)
    return true

  const { takeProfitTriggerPrice, stopLossTriggerPrice } = params

  if (!takeProfitTriggerPrice && !stopLossTriggerPrice) {
    return { message: $t('user.tradeDialogTpslFillAtLeastOne') }
  }

  const needsReferencePrice = Boolean(takeProfitTriggerPrice || stopLossTriggerPrice)
  if (needsReferencePrice && !isValidTpslReferencePrice(params.referencePrice)) {
    return { message: $t('user.tradeDialogTpslReferencePriceUnavailable') }
  }

  if (takeProfitTriggerPrice) {
    if (!isValidTpslTriggerPrice(takeProfitTriggerPrice)) {
      return { message: $t('user.tradeDialogTpslTakeProfitInvalid') }
    }

    if (params.side === 'long' && !isValidTpslTriggerDirection({
      field: 'takeProfit',
      side: params.side,
      referencePrice: params.referencePrice,
      triggerPrice: takeProfitTriggerPrice
    })) {
      return { message: $t('user.tradeDialogTpslTakeProfitAbovePrice') }
    }

    if (params.side === 'short' && !isValidTpslTriggerDirection({
      field: 'takeProfit',
      side: params.side,
      referencePrice: params.referencePrice,
      triggerPrice: takeProfitTriggerPrice
    })) {
      return { message: $t('user.tradeDialogTpslTakeProfitBelowPrice') }
    }
  }

  if (stopLossTriggerPrice) {
    if (!isValidTpslTriggerPrice(stopLossTriggerPrice)) {
      return { message: $t('user.tradeDialogTpslStopLossInvalid') }
    }

    if (params.side === 'long' && !isValidTpslTriggerDirection({
      field: 'stopLoss',
      side: params.side,
      referencePrice: params.referencePrice,
      triggerPrice: stopLossTriggerPrice
    })) {
      return { message: $t('user.tradeDialogTpslStopLossBelowPrice') }
    }

    if (params.side === 'short' && !isValidTpslTriggerDirection({
      field: 'stopLoss',
      side: params.side,
      referencePrice: params.referencePrice,
      triggerPrice: stopLossTriggerPrice
    })) {
      return { message: $t('user.tradeDialogTpslStopLossAbovePrice') }
    }
  }

  return true
}

export interface TradeDialogInputRangeBlurOptions {
  min?: string | null
  max?: string | null
  precision?: number
}

export type TradeDialogInputRangeViolation = 'belowMin' | 'aboveMax'

export interface TradeDialogInputRangeBlurResult {
  value: string
  violations: TradeDialogInputRangeViolation[]
}

/** 失焦时处理 min/max：低于 min 或 ≤0 清空，高于 max 截断到 max（避免输入过程中被组件 min/max 打断） */
export function resolveTradeDialogValueAfterRangeBlur(
  value: string,
  options: TradeDialogInputRangeBlurOptions = {}
) {
  if (!value)
    return value

  const valueBn = $b(value)
  if (valueBn.lte(0))
    return ''

  const minText = options.min?.trim()
  if (minText && $b(minText).gt(0) && valueBn.lt(minText))
    return ''

  const maxText = options.max?.trim()
  if (maxText && $b(maxText).gt(0) && valueBn.gt(maxText)) {
    return truncateTradeDialogValue(
      maxText,
      options.precision ?? tradeAccountSettingConfig.precision
    )
  }

  return value
}

/** 失焦：检测 min/max 越界并返回裁剪后的值（提示由调用方按 violations 展示，与提交校验一致） */
export function applyTradeDialogInputRangeOnBlur(
  value: string,
  options: TradeDialogInputRangeBlurOptions = {}
): TradeDialogInputRangeBlurResult {
  const violations: TradeDialogInputRangeViolation[] = []
  if (!value)
    return { value, violations }

  const valueBn = $b(value)
  if (valueBn.lte(0))
    return { value: '', violations }

  const minText = options.min?.trim()
  if (minText && $b(minText).gt(0) && valueBn.lt(minText))
    violations.push('belowMin')

  const maxText = options.max?.trim()
  if (maxText && $b(maxText).gt(0) && valueBn.gt(maxText))
    violations.push('aboveMax')

  return {
    value: resolveTradeDialogValueAfterRangeBlur(value, options),
    violations
  }
}

export function clampTradeDialogPercent(value: Parameters<typeof $b>[0]) {
  const rounded = $b(value).decimalPlaces(0, 1)
  if (rounded.lt(0))
    return 0
  if (rounded.gt(100))
    return 100
  return rounded.toNumber()
}

/** 进度条百分比四舍五入到整数并限制在 0–100 */
export function roundTradeDialogPercent(value: Parameters<typeof $b>[0]) {
  const rounded = $b(value).decimalPlaces(0, 4)
  if (rounded.lt(0))
    return 0
  if (rounded.gt(100))
    return 100
  return rounded.toNumber()
}

function normalizeContractEstimateFeeRate(feeRate?: string | null) {
  if (!feeRate || $b(feeRate).isNaN() || $b(feeRate).lt(0))
    return '0'

  return feeRate
}

/** 合约下单预估手续费率；pre-order 无费率时不使用假默认值 */
// TODO: 限价/市价与 maker/taker 的映射需与产品/后端最终确认
export function resolveContractEstimateFeeRate(
  orderPriceType: OrderPriceType,
  contractInfo: TradeDialogContractInfo | null
) {
  const rawRate = orderPriceType === 'limit'
    ? contractInfo?.makerFeeRate
    : contractInfo?.takerFeeRate

  return normalizeContractEstimateFeeRate(rawRate)
}

export function estimateContractOrderFee(
  price: string,
  quantity: string,
  feeRate: string
) {
  const priceBn = $b(price)
  const quantityBn = $b(quantity)
  if (!price || priceBn.lte(0) || !quantity || quantityBn.lte(0))
    return $b(0)

  return priceBn.times(quantityBn).times(normalizeContractEstimateFeeRate(feeRate))
}

/** 确认下单预估手续费：委托价格 × 委托数量 × takerFeeRate */
export function formatContractConfirmEstimatedFeeDisplay(options: {
  orderPriceType: OrderPriceType
  orderPrice: string
  currentPrice: string
  submitQuantity: string
  contractInfo: TradeDialogContractInfo | null
}) {
  const takerFeeRate = options.contractInfo?.takerFeeRate
  if (!takerFeeRate || $b(takerFeeRate).lte(0))
    return '--'

  const orderPrice = options.orderPriceType === 'limit'
    ? options.orderPrice
    : options.currentPrice

  if (!orderPrice || $b(orderPrice).lte(0) || !options.submitQuantity || $b(options.submitQuantity).lte(0))
    return '--'

  const feeBn = estimateContractOrderFee(orderPrice, options.submitQuantity, takerFeeRate)
  return `${formatTradeNumber(feeBn.toString())} ${TRADE_DIALOG_MARGIN_COIN}`
}

function canConvertContractAmountByPrice(price: string) {
  return !!price && $b(price).gt(0)
}

export function convertContractQuantityToValue(
  quantity: string,
  price: string,
  pricePrecision: number
) {
  if (!quantity || $b(quantity).lte(0) || !canConvertContractAmountByPrice(price))
    return ''

  return truncateTradeDialogValue($b(quantity).times(price), pricePrecision)
}

export function convertContractValueToQuantity(
  value: string,
  price: string,
  quantityPrecision: number
) {
  if (!value || $b(value).lte(0) || !canConvertContractAmountByPrice(price))
    return ''

  return truncateTradeDialogValue($b(value).div(price), quantityPrecision)
}

export function convertContractQuantityToCost(
  quantity: string,
  price: string,
  feeRate: string,
  pricePrecision: number
) {
  if (!quantity || $b(quantity).lte(0) || !canConvertContractAmountByPrice(price))
    return ''

  const notional = $b(quantity).times(price)
  const fee = estimateContractOrderFee(price, quantity, feeRate)
  return truncateTradeDialogValue(notional.plus(fee), pricePrecision)
}

export const CONTRACT_COST_MAX_PRICE_DEVIATION_RATIO = '0.5'

function normalizeContractCostEstimateFeeRate(feeRate?: string) {
  if (!feeRate)
    return '0'

  return feeRate
}

function normalizeContractCostEstimateRatio(ratio?: string) {
  if (!ratio || $b(ratio).isNaN() || $b(ratio).lt(0))
    return '0'

  return ratio
}

export function isContractCostPriceWithinDeviation(price: string, currentPrice: string) {
  const priceBn = $b(price)
  const currentPriceBn = $b(currentPrice)

  if (
    !price
    || priceBn.isNaN()
    || priceBn.lte(0)
    || !currentPrice
    || currentPriceBn.isNaN()
    || currentPriceBn.lte(0)
  ) {
    return false
  }

  return priceBn.minus(currentPriceBn).abs().div(currentPriceBn).lte(CONTRACT_COST_MAX_PRICE_DEVIATION_RATIO)
}

export function computeContractCostPrice(options: {
  price: string
  currentPrice: string
  leverage: string
  feeRate: string
  openCostUpRatio?: string
  feeRateUpRatio?: string
}) {
  const priceBn = $b(options.price)
  const leverageBn = $b(options.leverage)
  const feeRate = normalizeContractCostEstimateFeeRate(options.feeRate)
  const feeRateBn = $b(feeRate)

  if (
    !isContractCostPriceWithinDeviation(options.price, options.currentPrice)
    || !options.leverage
    || leverageBn.isNaN()
    || leverageBn.lte(0)
    || feeRateBn.isNaN()
    || feeRateBn.lt(0)
  ) {
    return ''
  }

  const openCostUpRatioBn = $b(normalizeContractCostEstimateRatio(options.openCostUpRatio))
  const feeRateUpRatioBn = $b(normalizeContractCostEstimateRatio(options.feeRateUpRatio))
  const marginRate = $b(1).plus(openCostUpRatioBn).div(leverageBn)
  const feeRateWithBuffer = feeRateBn.times($b(1).plus(feeRateUpRatioBn))

  return priceBn.times(marginRate.plus(feeRateWithBuffer)).toString()
}

export function convertContractCostToQuantity(
  cost: string,
  price: string,
  feeRate: string,
  quantityPrecision: number,
  options?: {
    currentPrice?: string
    leverage?: string
    openCostUpRatio?: string
    feeRateUpRatio?: string
  }
) {
  if (!cost || $b(cost).lte(0) || !canConvertContractAmountByPrice(price))
    return ''

  const denominator = options
    ? computeContractCostPrice({
        price,
        currentPrice: options.currentPrice ?? price,
        leverage: options.leverage ?? '',
        feeRate,
        openCostUpRatio: options.openCostUpRatio,
        feeRateUpRatio: options.feeRateUpRatio
      })
    : $b(price).times($b(1).plus(normalizeContractEstimateFeeRate(feeRate))).toString()

  if (!denominator || $b(denominator).lte(0))
    return ''

  return truncateTradeDialogValue($b(cost).div(denominator), quantityPrecision)
}

export function formatTakeProfitStopLossConfirmPriceDisplay(price: string, quoteSymbol: string) {
  if (!price)
    return '--'

  return `${$b(price).toPrice()} ${quoteSymbol}`
}

function estimateContractOpenLongLiquidationPrice(entryPrice: string, leverage: string, pricePrecision: number) {
  if (!entryPrice || !leverage || $b(entryPrice).lte(0) || $b(leverage).lte(0))
    return ''

  const liqPrice = $b(entryPrice).times($b(1).minus($b(1).div(leverage)))
  if (liqPrice.lte(0))
    return ''

  return truncateTradeDialogValue(liqPrice.toString(), pricePrecision)
}

export interface ContractEstimatedLiqPriceRequest {
  symbol: string
  credentialId: string
  posSide: 'long' | 'short'
  orderType: OrderPriceType
  openAmount: string
  openPrice?: string
}

export interface ContractEstimatedLiqPriceResult {
  supported: boolean
  displayPrice: string
  showLowRiskTooltip?: boolean
}

export function isLowRiskNoLiquidationPrice(value: string | number | null | undefined) {
  if (value === null || value === undefined || value === '')
    return false

  const valueBn = $b(value)
  return !valueBn.isNaN() && valueBn.lt(0)
}

export function getLowRiskNoLiquidationTooltipText() {
  return $t('user.tradeDialogLowRiskNoLiquidationTooltip')
}

export function buildContractEstimatedLiqPriceParams(options: ContractEstimatedLiqPriceRequest): FuturesLiqPriceParams | null {
  if (!options.symbol || !options.posSide || !options.orderType || !options.openAmount || $b(options.openAmount).lte(0))
    return null

  if (options.orderType === 'limit' && (!options.openPrice || $b(options.openPrice).lte(0)))
    return null

  return {
    symbol: options.symbol || void 0,
    credentialId: options.credentialId || void 0,
    productType: TRADE_DIALOG_FUTURES_PRODUCT_TYPE,
    marginCoin: TRADE_DIALOG_MARGIN_COIN,
    posSide: options.posSide,
    orderType: options.orderType,
    openAmount: options.openAmount,
    openPrice: options.orderType === 'limit' ? options.openPrice || void 0 : void 0
  }
}

export async function fetchContractEstimatedLiqPrice(options: ContractEstimatedLiqPriceRequest): Promise<ContractEstimatedLiqPriceResult> {
  const params = buildContractEstimatedLiqPriceParams(options)
  if (!params)
    return { supported: true, displayPrice: '' }

  const response = await api_getFuturesLiqPrice(params)
  if (!response.supported)
    return { supported: false, displayPrice: '' }

  if (!response.liqPrice || $b(response.liqPrice).eq(0))
    return { supported: true, displayPrice: '' }

  if (isLowRiskNoLiquidationPrice(response.liqPrice)) {
    return {
      supported: true,
      displayPrice: '--',
      showLowRiskTooltip: true
    }
  }

  return {
    supported: true,
    displayPrice: `${$b(response.liqPrice).toPrice()} ${TRADE_DIALOG_QUOTE_SYMBOL}`
  }
}

export function resolveContractConfirmLiquidationDisplay(options: {
  direction: ContractSubmitDirection
  positionMode: 'open' | 'close'
  longPosition: TradeDialogContractPosition | null | undefined
  shortPosition: TradeDialogContractPosition | null | undefined
  referencePrice: string
  leverage: string
  pricePrecision: number
}) {
  const holdSide = resolveContractHoldSideFromDirection(options.direction)
  const positionPrice = resolveContractLiquidationPriceBySide(
    options.longPosition,
    options.shortPosition,
    holdSide
  )

  if (positionPrice && $b(positionPrice).gt(0))
    return `${$b(positionPrice).toPrice()} ${TRADE_DIALOG_QUOTE_SYMBOL}`
  return ''
}

export async function resolveContractConfirmLiquidationDisplayAsync(options: {
  direction: ContractSubmitDirection
  positionMode: 'open' | 'close'
  longPosition: TradeDialogContractPosition | null | undefined
  shortPosition: TradeDialogContractPosition | null | undefined
  submitQuantity: string
  orderPriceType: OrderPriceType
  orderPrice: string
  currentPrice: string
  referencePrice: string
  leverage: string
  pricePrecision: number
  symbol: string
  credentialId: string
}) {
  const holdSide = resolveContractHoldSideFromDirection(options.direction)
  const positionPrice = resolveContractLiquidationPriceBySide(
    options.longPosition,
    options.shortPosition,
    holdSide
  )

  if (positionPrice && $b(positionPrice).gt(0)) {
    return {
      displayPrice: `${$b(positionPrice).toPrice()} ${TRADE_DIALOG_QUOTE_SYMBOL}`,
      tooltip: ''
    }
  }

  if (isLowRiskNoLiquidationPrice(positionPrice)) {
    return {
      displayPrice: '--',
      tooltip: getLowRiskNoLiquidationTooltipText()
    }
  }

  if (options.positionMode === 'open' && options.submitQuantity && $b(options.submitQuantity).gt(0)) {
    try {
      const result = await fetchContractEstimatedLiqPrice({
        symbol: options.symbol,
        credentialId: options.credentialId,
        posSide: resolveContractHoldSideFromDirection(options.direction),
        orderType: options.orderPriceType,
        openAmount: options.submitQuantity,
        openPrice: options.orderPriceType === 'limit' ? options.orderPrice : void 0
      })
      if (!result.supported)
        return { displayPrice: '', tooltip: '' }

      return {
        displayPrice: result.displayPrice,
        tooltip: result.showLowRiskTooltip ? getLowRiskNoLiquidationTooltipText() : ''
      }
    } catch (error) {
      console.error(error)
    }
  }

  return {
    displayPrice: '',
    tooltip: ''
  }
}

export function convertContractPercentToQuantity(
  percent: number,
  maxBase: string,
  quantityPrecision: number
) {
  if (!percent || percent <= 0 || !maxBase || $b(maxBase).lte(0))
    return ''

  return truncateTradeDialogValue($b(maxBase).times(percent).div(100), quantityPrecision)
}

export function resolveContractSubmitQuantity(options: {
  amountUnit: ContractAmountUnit
  amountInputMode?: ContractAmountInputMode
  percent?: number
  maxPercentBase?: string
  quantity: string
  contractCost: string
  contractValue: string
  referencePrice: string
  currentPrice?: string
  leverage?: string
  feeRate: string
  openCostUpRatio?: string
  feeRateUpRatio?: string
  quantityPrecision: number
  pricePrecision: number
}) {
  const {
    amountUnit,
    amountInputMode = 'manual',
    percent = 0,
    maxPercentBase = '',
    quantity,
    contractCost,
    contractValue,
    referencePrice,
    currentPrice = referencePrice,
    leverage = '',
    feeRate,
    openCostUpRatio,
    feeRateUpRatio,
    quantityPrecision,
    pricePrecision
  } = options

  if (amountInputMode === 'percent') {
    const dimensionPrecision = amountUnit === 'quantity' ? quantityPrecision : pricePrecision
    const dimensionValue = convertContractPercentToQuantity(percent, maxPercentBase, dimensionPrecision)
    if (!dimensionValue)
      return ''

    if (amountUnit === 'quantity')
      return dimensionValue

    if (!referencePrice || $b(referencePrice).lte(0))
      return ''

    if (amountUnit === 'cost') {
      return convertContractCostToQuantity(
        dimensionValue,
        referencePrice,
        feeRate,
        quantityPrecision,
        {
          currentPrice,
          leverage,
          openCostUpRatio,
          feeRateUpRatio
        }
      )
    }

    return convertContractValueToQuantity(
      dimensionValue,
      referencePrice,
      quantityPrecision
    )
  }

  if (amountUnit === 'quantity') {
    if (!quantity || $b(quantity).lte(0))
      return ''

    return truncateTradeDialogValue(quantity, quantityPrecision)
  }

  if (!referencePrice || $b(referencePrice).lte(0))
    return ''

  if (amountUnit === 'cost') {
    return convertContractCostToQuantity(
      contractCost,
      referencePrice,
      feeRate,
      quantityPrecision,
      {
        currentPrice,
        leverage,
        openCostUpRatio,
        feeRateUpRatio
      }
    )
  }

  return convertContractValueToQuantity(
    contractValue,
    referencePrice,
    quantityPrecision
  )
}

export function parseTradeDialogMinLever(minLever?: string | number | null) {
  if (minLever === void 0 || minLever === null || minLever === '')
    return TRADE_DIALOG_LEVERAGE_MIN

  const rounded = $b(minLever).decimalPlaces(0, 1)
  if (rounded.isNaN() || rounded.lt(TRADE_DIALOG_LEVERAGE_MIN))
    return TRADE_DIALOG_LEVERAGE_MIN

  return rounded.toNumber()
}

export function parseTradeDialogMaxLever(maxLever?: string | number | null) {
  if (maxLever === void 0 || maxLever === null || maxLever === '')
    return TRADE_DIALOG_LEVERAGE_MAX

  const rounded = $b(maxLever).decimalPlaces(0, 1)
  if (rounded.isNaN() || rounded.lt(TRADE_DIALOG_LEVERAGE_MIN))
    return TRADE_DIALOG_LEVERAGE_MIN

  return rounded.toNumber()
}

export function resolveTradeDialogLeverageRange(
  minLever?: string | number | null,
  maxLever?: string | number | null
): TradeDialogLeverageRange {
  const parsedMin = parseTradeDialogMinLever(minLever)
  let parsedMax = parseTradeDialogMaxLever(maxLever)

  if (parsedMax < parsedMin)
    parsedMax = parsedMin

  return {
    minLever: parsedMin,
    maxLever: parsedMax
  }
}

const TRADE_DIALOG_LEVERAGE_MARK_MIN_GAP = 5

function normalizeTradeDialogLeverageMarks(markCandidates: number[], minLever: number, maxLever: number) {
  return [...new Set(
    markCandidates.filter(mark => mark >= minLever && mark <= maxLever)
  )].sort((left, right) => left - right)
}

function shouldKeepDenseTradeDialogLeverageMark(mark: number, lastMark: number) {
  return mark - lastMark >= TRADE_DIALOG_LEVERAGE_MARK_MIN_GAP
    || mark % TRADE_DIALOG_LEVERAGE_MARK_MIN_GAP === 0
}

function filterDenseTradeDialogLeverageMarks(marks: number[], minLever: number, maxLever: number) {
  const normalizedMarks = normalizeTradeDialogLeverageMarks(marks, minLever, maxLever)
  const filteredMarks: number[] = []

  for (const mark of normalizedMarks) {
    const isBoundary = mark === minLever || mark === maxLever
    const lastMark = filteredMarks.at(-1)

    if (isBoundary || lastMark === void 0 || shouldKeepDenseTradeDialogLeverageMark(mark, lastMark))
      filteredMarks.push(mark)
  }

  return normalizeTradeDialogLeverageMarks(filteredMarks, minLever, maxLever)
}

export function buildTradeDialogLeverageMarks(
  minLever: number,
  maxLever: number,
  tierLeverages: Array<number | string | null | undefined> = []
) {
  const tierMarks = tierLeverages
    .map(leverage => clampTradeDialogLeverage(leverage, { minLever, maxLever }))
    .filter(mark => mark > 0)

  const markCandidates = tierMarks.length
    ? [minLever, ...tierMarks, maxLever]
    : [minLever, ...TRADE_DIALOG_LEVERAGE_MARKS, maxLever]

  return tierMarks.length
    ? filterDenseTradeDialogLeverageMarks(markCandidates, minLever, maxLever)
    : normalizeTradeDialogLeverageMarks(markCandidates, minLever, maxLever)
}

export function clampTradeDialogLeverage(
  value: Parameters<typeof $b>[0],
  maxLeverOrRange?: number | TradeDialogLeverageRange
) {
  const range = typeof maxLeverOrRange === 'number'
    ? resolveTradeDialogLeverageRange(TRADE_DIALOG_LEVERAGE_MIN, maxLeverOrRange)
    : maxLeverOrRange ?? resolveTradeDialogLeverageRange()

  if (value === void 0 || value === null || value === '')
    return 0

  const rounded = $b(value).decimalPlaces(0, 1)
  if (rounded.isNaN())
    return 0

  if (rounded.lt(range.minLever))
    return range.minLever

  if (rounded.gt(range.maxLever))
    return range.maxLever

  return rounded.toNumber()
}

export type TradeDialogContractUsdtRowId
  = | 'equity'
    | 'walletBalance'
    | 'available'
    | 'unrealizedPnl'
    | 'realizedPnl'
    | 'fundLeverage'
    | 'occupied'
    | 'frozen'

export const TRADE_DIALOG_CONTRACT_USDT_ROW_IDS: TradeDialogContractUsdtRowId[] = [
  'equity',
  'walletBalance',
  'available',
  'unrealizedPnl',
  'realizedPnl',
  'fundLeverage',
  'occupied',
  'frozen'
]

export function formatSignedTradeDialogAssetPnl(value: string | number | null | undefined) {
  if (value === null || value === undefined || value === '')
    return '--'

  const compared = $b(value).comparedTo(0)
  if (!compared)
    return $b(value).toFormat(2, 1)

  const prefix = compared > 0 ? '+' : '-'
  return `${prefix}${$b(value).abs().toFormat(2, 1)}`
}

export function formatTradeDialogOverviewAmount(value: string | null | undefined) {
  if (!value)
    return '--'

  return $b(value).toPrice()
}

export function findTradeDialogSpotHolding(
  holdings: TradeApiHoldingResult | null,
  coin: string
) {
  return holdings?.spotHoldings.list.find(item => item.coin === coin) ?? null
}

export function sumTradeDialogFuturesUnrealizedPnl(holdings: TradeApiHoldingResult | null) {
  const list = holdings?.futuresHoldings.list ?? []
  if (!list.length)
    return null

  return list.reduce(
    (sum, item) => sum.plus(item.unrealizedPL ?? 0),
    $b(0)
  )
}

export function calcTradeDialogFuturesOccupiedMargin(holdings: TradeApiHoldingResult | null) {
  const list = holdings?.futuresHoldings.list ?? []
  if (!list.length)
    return null

  const total = list.reduce((sum, item) => {
    if (!item.markPrice || !item.total || !item.leverage)
      return sum

    return sum.plus(
      $b(item.markPrice).times(item.total).div(item.leverage)
    )
  }, $b(0))

  return total.gt(0) ? total : null
}

export function resolveTradeDialogFundLeverage(
  holdings: TradeApiHoldingResult | null,
  symbol: string,
  activeSide: 'long' | 'short' = 'long'
) {
  const list = holdings?.futuresHoldings.list.filter(item => item.symbol === symbol) ?? []
  if (!list.length)
    return null

  const preferred = list.find(item => item.holdSide === activeSide)
  if (preferred?.leverage)
    return preferred.leverage

  return list[0]?.leverage ?? null
}

export function resolveTradeDialogUsdtFrozen(holdings: TradeApiHoldingResult | null) {
  const usdt = findTradeDialogSpotHolding(holdings, TRADE_DIALOG_QUOTE_SYMBOL)
  if (!usdt?.frozen || $b(usdt.frozen).lte(0))
    return null

  return usdt.frozen
}

export function calcTradeDialogMaintenanceMargin(
  positions: TradeDialogContractPosition[],
  maintenanceMarginRate: string | null | undefined
) {
  if (!maintenanceMarginRate || !positions.length)
    return null

  const total = positions.reduce((sum, position) => {
    if (!position.markPrice || !position.total)
      return sum

    return sum.plus(
      $b(position.markPrice).times(position.total).times(maintenanceMarginRate)
    )
  }, $b(0))

  return total.gt(0) ? total : null
}

export function enrichSpotAccountInfoPanelData(
  base: SpotAccountInfoPanelData,
  overview: TradeApiOverviewResult | null
): SpotAccountInfoPanelData {
  if (!overview)
    return base

  if (overview.totalPnlUsdt === null)
    return base

  return {
    ...base,
    cumulativePnl: formatSignedTradeDialogAssetPnl(overview.totalPnlUsdt)
  }
}

export function enrichContractAccountInfoPanelData(
  base: ContractAccountInfoPanelData,
  overview: TradeApiOverviewResult | null,
  holdings: TradeApiHoldingResult | null,
  symbol: string,
  assetContext: TradeDialogContractAccountAssetContext
): ContractAccountInfoPanelData {
  const usdtRowValues: Partial<Record<TradeDialogContractUsdtRowId, string>> = {}

  if (overview?.totalUsdt) {
    const totalUsdtDisplay = formatTradeDialogOverviewAmount(overview.totalUsdt)
    usdtRowValues.equity = totalUsdtDisplay
    usdtRowValues.walletBalance = totalUsdtDisplay
  }

  const unrealizedSum = sumTradeDialogFuturesUnrealizedPnl(holdings)
  if (unrealizedSum)
    usdtRowValues.unrealizedPnl = formatSignedTradeDialogAssetPnl(unrealizedSum.toString())

  const occupied = calcTradeDialogFuturesOccupiedMargin(holdings)
  if (occupied)
    usdtRowValues.occupied = formatTradeNumber(occupied.toString())

  const frozen = resolveTradeDialogUsdtFrozen(holdings)
  if (frozen)
    usdtRowValues.frozen = formatTradeNumber(frozen)

  const leverage = resolveTradeDialogFundLeverage(
    holdings,
    symbol,
    assetContext.activeTradeSide
  )
  if (leverage)
    usdtRowValues.fundLeverage = `${leverage}x`

  const usdtRows = base.usdtRows.map((row, index) => {
    const rowId = TRADE_DIALOG_CONTRACT_USDT_ROW_IDS[index]
    const override = rowId ? usdtRowValues[rowId] : undefined
    if (override !== undefined)
      return { ...row, value: override }

    return row
  })

  const maintenanceMargin = calcTradeDialogMaintenanceMargin(
    assetContext.positions,
    assetContext.maintenanceMarginRate
  )

  return {
    ...base,
    maintenanceMargin: maintenanceMargin
      ? formatTradeNumber(maintenanceMargin.toString())
      : base.maintenanceMargin,
    usdtRows
  }
}
