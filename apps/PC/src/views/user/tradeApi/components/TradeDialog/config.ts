import type { ContractFormState, SpotFormState, TradeMode } from './types'
import { $b } from '@/utils'

export const TRADE_DIALOG_EXCHANGE = 'BITGET' // 目前仅对接 BITGET
export const TRADE_DIALOG_QUOTE_SYMBOL = 'USDT' // 本期 Bitget 现货/合约均为 USDT 计价，coinSymbol 由后端拼 USDT 交易对
export const TRADE_DIALOG_FUTURES_PRODUCT_TYPE = 'USDT-FUTURES' // 行情与下单接口本期默认且仅支持 USDT 本位合约
export const TRADE_DIALOG_MARGIN_COIN = 'USDT' // USDT-FUTURES 保证金币种，与 pre-order / 下单接口默认值一致
export const TRADE_DIALOG_FORCE = 'gtc' // 委托策略默认 gtc，弹窗暂未提供 ioc/fok/post_only 选择
export const TRADE_DIALOG_MAX_OPEN_BUFFER = 0.0015 // 最大可开 M1 保证金 buffer，0.15%
/** 开启后在控制台输出最大可开 M1/M2 各字段明细（排查 -- 时使用，上线前改 false） */
export const TRADE_DIALOG_MAX_OPEN_DEBUG = false

export const tradeAccountSettingConfig = {
  defaultMode: 'contract' as TradeMode,
  resetOnOpen: true,
  precision: 6
}

export const TRADE_DIALOG_LEVERAGE_MIN = 1
export const TRADE_DIALOG_LEVERAGE_MAX = 125
export const TRADE_DIALOG_LEVERAGE_MARKS = [
  TRADE_DIALOG_LEVERAGE_MIN,
  3,
  5,
  10,
  20,
  25,
  50,
  75,
  100,
  TRADE_DIALOG_LEVERAGE_MAX
]

const TRADE_DIALOG_MARGIN_MODE_HINT_PREFIX = 'valulu-trade-dialog-margin-mode-hint-dismissed'

export function getTradeDialogMarginModeHintDismissed(tradingPair: string) {
  if (!tradingPair)
    return false

  try {
    return window.localStorage.getItem(`${TRADE_DIALOG_MARGIN_MODE_HINT_PREFIX}:${tradingPair}`) === '1'
  } catch {
    return false
  }
}

export function setTradeDialogMarginModeHintDismissed(tradingPair: string, dismissed: boolean) {
  if (!tradingPair)
    return

  try {
    window.localStorage.setItem(
      `${TRADE_DIALOG_MARGIN_MODE_HINT_PREFIX}:${tradingPair}`,
      dismissed ? '1' : '0'
    )
  } catch {
    // ignore quota / private mode
  }
}

export function truncateTradeDialogValue(
  value: Parameters<typeof $b>[0] | null | undefined,
  precision: number = tradeAccountSettingConfig.precision
) {
  if (value === void 0 || value === null || value === '')
    return ''

  const truncated = $b(value).decimalPlaces(precision, 1).toFixed(precision)
  return precision > 0 ? truncated.replace(/\.?0+$/, '') : truncated
}

/** 按精度四舍五入（失焦回填数量等场景） */
export function roundTradeDialogValue(
  value: Parameters<typeof $b>[0] | null | undefined,
  precision: number = tradeAccountSettingConfig.precision
) {
  if (value === void 0 || value === null || value === '')
    return ''

  const rounded = $b(value).decimalPlaces(precision, 4).toFixed(precision)
  return precision > 0 ? rounded.replace(/\.?0+$/, '') : rounded
}

/** 交易额 = 价格 × 数量（结果按 pricePrecision 向下取整） */
export function computeTradeTotalFromQuantity(
  price: Parameters<typeof $b>[0],
  quantity: Parameters<typeof $b>[0],
  pricePrecision: number = tradeAccountSettingConfig.precision
) {
  const priceBn = $b(price)
  const quantityBn = $b(quantity)
  if (priceBn.lte(0) || quantityBn.lte(0))
    return ''

  return truncateTradeDialogValue(priceBn.times(quantityBn), pricePrecision)
}

/** 数量 = 交易额 ÷ 价格（向下取整到 quantityPrecision） */
export function computeTradeQuantityFromTotal(
  total: Parameters<typeof $b>[0],
  price: Parameters<typeof $b>[0],
  quantityPrecision: number = tradeAccountSettingConfig.precision
) {
  const priceBn = $b(price)
  if (priceBn.lte(0))
    return ''

  return truncateTradeDialogValue($b(total).div(priceBn), quantityPrecision)
}

export function createTakeProfitStopLossState() {
  return {
    enabled: false,
    takeProfitTriggerPrice: '',
    stopLossTriggerPrice: ''
  }
}

export function createSpotFormState(): SpotFormState {
  return {
    orderPriceType: 'limit',
    price: '',
    amount: '',
    total: '',
    marketAmountUnit: 'baseCoin',
    amountInputMode: 'manual',
    percent: 0,
    takeProfitStopLoss: createTakeProfitStopLossState()
  }
}

export function createContractFormState(): ContractFormState {
  return {
    marginMode: 'cross',
    leverage: '1',
    leveragePercent: 1,
    positionMode: 'open',
    orderPriceType: 'limit',
    price: '',
    amount: '',
    contractCost: '',
    contractValue: '',
    amountUnit: 'value',
    amountInputMode: 'manual',
    percent: 0,
    takeProfitStopLoss: createTakeProfitStopLossState()
  }
}
