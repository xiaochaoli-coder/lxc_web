import type { FuturesMaintenanceMarginTier, TradeOrderStatus } from '@valulu/api/tradeOrder'

export type TradeMode = 'spot' | 'contract'

export type OrderPriceType = 'limit' | 'market'

export type MarginMode = 'cross' | 'isolated'

export type PositionMode = 'open' | 'close'

export type ContractAmountUnit = 'quantity' | 'cost' | 'value'
export type SpotMarketAmountUnit = 'baseCoin' | 'quoteCoin'

/** 数量输入来源：进度条为百分比展示，输入框手输为具体数值 */
export type ContractAmountInputMode = 'manual' | 'percent'

export interface SelectOption {
  label: string
  value: string
  disabled?: boolean
  baseCoin?: string
  baseVsTokenId?: number
  quoteCoin?: string
  minTradeUsdt?: string
  minTradeAmount?: string
  minTradeNum?: string
  pricePrecision?: number
  quantityPrecision?: number
  priceEndStep?: string
  sizeMultiplier?: string
  minLever?: string
  maxLever?: string
  openCostUpRatio?: string
  feeRateUpRatio?: string
  symbolType?: string
  deliveryTime?: string
}

export interface TradeDialogLeverageRange {
  minLever: number
  maxLever: number
}

export interface ContractAccountInfoRow {
  label: string
  value: string
  subValue?: string
}

export interface SpotAccountInfoPanelData {
  baseSymbol: string
  baseAvailable: string
  baseAvailableUsd: string
  breakevenPrice: string
  cumulativePnl: string
  quoteSymbol: string
  quoteAvailable: string
  quoteAvailableUsd: string
}

export interface ContractAccountInfoPanelData {
  estimatedMargin: string
  maintenanceMarginRate: string
  maintenanceMargin: string
  liquidationPrice: string
  availableMargin: string
  usdtRows: ContractAccountInfoRow[]
  contractInfoRows: ContractAccountInfoRow[]
}

export function createEmptySpotAccountInfoPanelData(): SpotAccountInfoPanelData {
  return {
    baseSymbol: 'BTC',
    baseAvailable: '--',
    baseAvailableUsd: '--',
    breakevenPrice: '--',
    cumulativePnl: '--',
    quoteSymbol: 'USDT',
    quoteAvailable: '--',
    quoteAvailableUsd: '--'
  }
}

export function createEmptyContractAccountInfoPanelData(): ContractAccountInfoPanelData {
  return {
    estimatedMargin: '--',
    maintenanceMarginRate: '--',
    maintenanceMargin: '--',
    liquidationPrice: '--',
    availableMargin: '--',
    usdtRows: [],
    contractInfoRows: []
  }
}

export interface TakeProfitStopLossState {
  enabled: boolean
  takeProfitTriggerPrice: string
  stopLossTriggerPrice: string
}

export interface SpotFormState {
  orderPriceType: OrderPriceType
  price: string
  amount: string
  total: string
  marketAmountUnit: SpotMarketAmountUnit
  /** 数量输入来源：进度条驱动为 percent，输入框手输为 manual */
  amountInputMode: ContractAmountInputMode
  percent: number
  takeProfitStopLoss: TakeProfitStopLossState
}

export interface ContractFormState {
  marginMode: MarginMode
  leverage: string
  leveragePercent: number
  positionMode: PositionMode
  orderPriceType: OrderPriceType
  price: string
  amount: string
  contractCost: string
  contractValue: string
  amountUnit: ContractAmountUnit
  amountInputMode: ContractAmountInputMode
  percent: number
  takeProfitStopLoss: TakeProfitStopLossState
}

export interface AccountInfoItem {
  label: string
  value?: string
  isTitle?: boolean
}

export type SpotSubmitDirection = 'buy' | 'sell'

export type ContractSubmitDirection = 'long' | 'short' | 'closeLong' | 'closeShort'

export interface ContractOrderConfirmSnapshot {
  direction: ContractSubmitDirection
  displaySymbol: string
  symbol: string
  marginMode: MarginMode
  leverage: string
  orderPriceType: OrderPriceType
  orderPrice: string
  currentPrice: string
  estimatedMargin: string
  amountUnit: ContractAmountUnit
  amountInputMode: ContractAmountInputMode
  inputCost: string
  inputValue: string
  inputPercent: number
  submitQuantity: string
  estimatedFee: string
  liquidationPrice: string
  liquidationPriceTooltip?: string
  takeProfitStopLossEnabled: boolean
  takeProfitTriggerPriceDisplay: string
  stopLossTriggerPriceDisplay: string
}

export interface TradeDialogSubmitContext {
  symbol: string
  credentialId: string
  referencePrice?: string
  referencePricePrecision?: number
  minLever?: string
  maxLever?: string
}

export interface TradeDialogSuccessPayload {
  mode: TradeMode
  orderId: number
  status: TradeOrderStatus
  symbol: string
  credentialId: string
  direction: SpotSubmitDirection | ContractSubmitDirection
}

export interface TradeDialogFormExpose {
  clear: () => void
  getSpotAccountInfo: () => SpotAccountInfoPanelData
  getContractAccountInfo: () => ContractAccountInfoPanelData
  getContractAccountAssetContext?: () => TradeDialogContractAccountAssetContext
  getAccountInfoLoading: () => boolean
  refreshPreOrder: () => Promise<void>
  refreshContractMarginMode?: () => Promise<void>
}

export interface TradeDialogContractAccountAssetContext {
  activeTradeSide: 'long' | 'short'
  maintenanceMarginRate: string | null
  positions: TradeDialogContractPosition[]
}

export interface TradeDialogSpotInfo {
  currentPrice: string
  availableUsdt: string
  holdingQty: string
  makerFeeRate: string
  takerFeeRate: string
}

export interface TradeDialogContractPosition {
  symbol: string
  holdSide: 'long' | 'short'
  total: string
  available: string
  unrealizedPL: string
  markPrice: string
  liquidationPrice: string
  leverage: number
  marginCoin: string
  breakEvenPrice: string
  achievedProfits: string
  totalPnl: string
  totalFee: string
  deductedFee: string
}

export interface TradeDialogContractInfo {
  currentPrice: string
  quoteCoin: string
  bidPrice: string
  askPrice: string
  availableMargin: string
  maintenanceMarginRate: string
  makerFeeRate: string
  takerFeeRate: string
  longPositionValue: string
  shortPositionValue: string
  longPendingOpenOrderValue: string
  shortPendingOpenOrderValue: string
  maintenanceMarginTiers: FuturesMaintenanceMarginTier[]
  positions: TradeDialogContractPosition[]
}
