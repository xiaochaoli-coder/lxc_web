import type { PageResult } from '../types/common'

export type TradeOrderForce = 'gtc' | 'ioc' | 'fok' | 'post_only'

export type TradeOrderSide = 1 | 2

export type TradeOrderType = 1 | 2

export type TradeType = 1 | 2

export type FuturesTradeSide = 'open' | 'close'

export type FuturesMarginMode = 'crossed' | 'isolated'

export type FuturesHoldSide = 'long' | 'short'

export type FuturesTriggerType = 'mark_price' | 'fill_price'

export type FuturesTpslMode = 'FULL' | 'PARTIAL'

export type TradeOrderSource = 'PLATFORM' | 'API' | 'WEB' | 'APP' | 'SYS' | 'TPSL' | 'UNKNOWN'

export type TradeOrderStrategyType = 'TPSL' | 'TRIGGER' | 'TRAILING'

export type TradeOrderStatus = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9

export interface TradeOrderBaseParams {
  symbol?: string
  coinSymbol?: string
  credentialId?: string | number
  tradePasswordToken?: string
}

export interface SpotPreOrderParams extends TradeOrderBaseParams {}

export interface SpotPreOrderResult {
  currentPrice: string
  availableUsdt: string
  holdingQty: string
  makerFeeRate: string
  takerFeeRate: string
}

export interface FuturesMaintenanceMarginTier {
  tier: number
  minValue: string
  maxValue: string
  leverage: number
  maintenanceMarginRate: string
}

export interface FuturesPositionItem {
  symbol: string
  holdSide: FuturesHoldSide
  total: string
  available: string
  unrealizedPL: string
  markPrice: string
  liquidationPrice: string
  leverage: number
  marginCoin: string
  breakEvenPrice?: string
  achievedProfits?: string
  totalPnl?: string
  totalFee?: string
  deductedFee?: string
}

export interface FuturesMarketTicker {
  lastPrice: string
  bidPrice: string
  askPrice: string
  bidSize?: string
  askSize?: string
  openPrice24h?: string
  highPrice24h?: string
  lowPrice24h?: string
  priceChangeRate24h?: string
  baseVolume24h?: string
  quoteVolume24h?: string
  markPrice?: string | null
  indexPrice?: string | null
  fundingRate?: string | null
  timestamp?: number
}

export interface FuturesPreOrderParams extends TradeOrderBaseParams {
  productType?: string
  marginCoin?: string
}

export interface FuturesPreOrderResult {
  currentPrice: string
  quoteCoin?: string
  marketTicker?: FuturesMarketTicker
  bidPrice?: string
  askPrice?: string
  availableMargin: string
  makerFeeRate?: string | null
  takerFeeRate?: string | null
  maintenanceMarginRate?: string | null
  longPositionValue?: string
  shortPositionValue?: string
  longPendingOpenOrderValue?: string
  shortPendingOpenOrderValue?: string
  maintenanceMarginTiers?: FuturesMaintenanceMarginTier[]
  positions: FuturesPositionItem[]
}

export type FuturesMaxOpenOrderType = 'limit' | 'market'

export interface FuturesMaxOpenParams extends TradeOrderBaseParams {
  productType?: string
  marginCoin?: string
  posSide: FuturesHoldSide
  orderType: FuturesMaxOpenOrderType
  openPrice?: string
}

export interface FuturesMaxOpenResult {
  maxOpenQty: string | null
  maxOpenValue: string | null
  supported: boolean
}

export interface FuturesMaxOpenAvailableParams extends TradeOrderBaseParams {
  productType?: string
  marginCoin?: string
  orderType: FuturesMaxOpenOrderType
  marginMode: FuturesMarginMode
  leverage: number
  buyDelegateCount?: string
  sellDelegateCount?: string
  buyPrice?: string
  sellPrice?: string
}

export interface FuturesMaxOpenAvailableResult {
  available: string
  buyOpenCost: string | null
  sellOpenCost: string | null
  maxBuyOpen: string
  maxSellOpen: string
  supported: boolean
  accountType: string
}

export interface FuturesOpenCountParams extends TradeOrderBaseParams {
  productType?: string
  marginCoin?: string
  openAmount: string
  openPrice: string
  leverage?: number
}

export interface FuturesOpenCountResult {
  openCount: string | null
  supported: boolean
}

export interface FuturesLiqPriceParams extends TradeOrderBaseParams {
  productType?: string
  marginCoin?: string
  posSide: FuturesHoldSide
  orderType: FuturesMaxOpenOrderType
  openAmount: string
  openPrice?: string
}

export interface FuturesLiqPriceResult {
  liqPrice: string | null
  supported: boolean
}

export interface SpotPlaceOrderParams extends TradeOrderBaseParams {
  side: TradeOrderSide
  orderType: TradeOrderType
  price?: string
  size: string
  force?: TradeOrderForce
  presetTakeProfitPrice?: string
  presetStopLossPrice?: string
}

export interface FuturesPlaceOrderParams extends TradeOrderBaseParams {
  side: TradeOrderSide
  tradeSide: FuturesTradeSide
  orderType: TradeOrderType
  price?: string
  size: string
  productType?: string
  marginMode: FuturesMarginMode
  marginCoin?: string
  leverage?: number
  force?: TradeOrderForce
  presetStopSurplusPrice?: string
  presetStopLossPrice?: string
}

/** 保存指定合约的账户杠杆设置，不创建订单。 */
interface FuturesSetLeverageParamsBase {
  credentialId?: string | number
  symbol: string
  productType?: string
  marginCoin?: string
  tradePasswordToken?: string
}

export type FuturesSetLeverageParams
  = | (FuturesSetLeverageParamsBase & {
    marginMode: 'crossed'
    leverage: number
  })
  | (FuturesSetLeverageParamsBase & {
    marginMode: 'isolated'
    longLeverage: number
    shortLeverage: number
  })

export interface FuturesLeverageInfoParams {
  credentialId?: string | number
  symbol: string
  productType?: string
  marginMode: FuturesMarginMode
  marginCoin?: string
}

export interface FuturesLeverageInfo {
  accountType: 'CLASSIC' | 'UTA'
  symbol: string
  productType: string
  marginCoin: string
  marginMode: FuturesMarginMode
  positionMode: 'one_way_mode' | 'hedge_mode'
  leverage: number | null
  longLeverage: number | null
  shortLeverage: number | null
}

export interface PlaceOrderResult {
  orderId: number
  clientOid: string
  exchangeOrderId: string | null
  status: TradeOrderStatus
  symbol: string
}

export interface FuturesPlaceTpslParams extends TradeOrderBaseParams {
  vsTokenId?: string | number
  productType?: string
  marginCoin?: string
  holdSide: FuturesHoldSide
  tpslMode?: FuturesTpslMode
  takeProfitPrice?: string
  stopLossPrice?: string
  size?: string
  triggerType?: FuturesTriggerType
}

export interface FuturesPlaceTpslResult {
  symbol: string
  accountType?: 'CLASSIC' | 'UTA' | string
  tpslMode?: FuturesTpslMode
  strategyOrderId?: string | null
  takeProfitOrderId: string | null
  stopLossOrderId: string | null
}

export interface FuturesFlashCloseParams extends TradeOrderBaseParams {
  vsTokenId?: string | number
  productType?: string
  holdSide: FuturesHoldSide
}

export type FuturesActionStatus = 'SUBMITTED' | 'PARTIAL_SUCCESS'

export interface FuturesActionOrder {
  localOrderId?: string | null
  clientOid?: string | null
  exchangeOrderId?: string | null
  code?: string | null
  message?: string | null
}

export interface FuturesFlashCloseResult {
  accountType: 'CLASSIC' | 'UTA' | string
  symbol: string
  holdSide: FuturesHoldSide
  status: FuturesActionStatus
  orders: FuturesActionOrder[]
  failures: FuturesActionOrder[]
}

export type FuturesReverseType = 'PARTIAL' | 'FULL' | 'EXCESS'

export type FuturesReverseActionStatus = 'CREATED' | 'CLOSE_SUBMITTING' | 'CLOSE_PENDING' | 'CLOSE_PARTIAL' | 'TPSL_CANCELLING' | 'TPSL_PENDING' | 'OPEN_SUBMITTING' | 'OPEN_PENDING' | 'SUCCESS' | 'CLOSE_ONLY' | 'FAILED'

export interface FuturesReversePrecheckParams extends TradeOrderBaseParams {
  vsTokenId?: string | number
  productType?: string
  marginCoin?: string
  holdSide: FuturesHoldSide
  size: string
}

export interface FuturesReversePrecheckResult {
  accountType?: 'CLASSIC' | 'UTA' | string
  positionMode?: 'ONE_WAY' | 'HEDGE' | string
  symbol: string
  sourceHoldSide?: FuturesHoldSide
  targetHoldSide?: FuturesHoldSide
  positionSize: string
  availableSize: string
  requestSize: string
  minOrderSize?: string
  sizeStep?: string
  quantityPrecision?: number
  closeTargetSize: string
  openTargetSize: string
  reverseType: FuturesReverseType
  marginMode?: FuturesMarginMode
  leverage?: number | null
  estimatedCloseFee?: string | null
  estimatedOpenFee?: string | null
  canReverse: boolean
  rejectCode?: number | null
  rejectMessage?: string | null
}

export interface FuturesReverseParams extends FuturesReversePrecheckParams {
  requestId: string
  tradePasswordToken?: string
}

export interface FuturesReverseResult {
  reverseActionId: string
  accountType?: 'CLASSIC' | 'UTA' | string
  mode?: 'COMPOSITE' | string
  status: FuturesReverseActionStatus
  symbol: string
  sourceHoldSide: FuturesHoldSide
  targetHoldSide: FuturesHoldSide
  requestedSize: string
  reverseType: FuturesReverseType
  positionSize?: string
  closeTargetSize?: string
  openTargetSize?: string
  closeFilledSize?: string
  openFilledSize?: string
  tpslStatus?: string
  tpslTotalCount?: number
  tpslCancelledCount?: number
  failureStage?: 'CLOSE' | 'TPSL' | 'OPEN' | 'COMPENSATE' | null
  errorCode?: string | null
  errorMessage?: string | null
  message?: string | null
}

export interface TradeOrderListParams {
  pageNum: number
  pageSize: number
  tradeType?: TradeType
  status?: TradeOrderStatus
  symbol?: string
  beginTime?: string
  endTime?: string
}

export interface TradeOrderActiveParams {
  page: number
  pageSize: number
  tradeType?: TradeType
  symbol?: string
  vsTokenId?: number | string
  credentialId?: number
}

export interface TradeOrderHistoryParams {
  page: number
  pageSize: number
  tradeType?: TradeType
  symbol?: string
  vsTokenId?: number | string
  credentialId?: string | number
  beginTime?: number
  endTime?: number
}

export interface TradeOrderFillItem {
  fillId: string
  price: string
  size: string
  fee: string
  feeCurrency: string
  fillTime: string
}

export interface TradeOrderItem {
  id: number
  tradeType: TradeType
  symbol: string
  baseCoin?: string | null
  canChase: boolean
  vsTokenId: number | null
  side: TradeOrderSide
  tradeSide: FuturesTradeSide | null
  marginMode: FuturesMarginMode | null
  orderType: TradeOrderType
  status: TradeOrderStatus
  statusDesc: string
  price: string | null
  size: string
  tradeValue: string | null
  filledSize: string
  avgPrice: string | null
  fee: string | null
  feeCurrency: string | null
  errorMsg: string | null
  orderSource: TradeOrderSource
  strategyType: TradeOrderStrategyType | null
  strategySubType: string | null
  tpslMode?: FuturesTpslMode
  triggerPrice: string | null
  triggerType: string | null
  executePrice: string | null
  callbackRatio: string | null
  takeProfitPrice: string | null
  stopLossPrice: string | null
  takeProfitExecutePrice: string | null
  stopLossExecutePrice: string | null
  takeProfitTriggerType: string | null
  stopLossTriggerType: string | null
  takeProfitOrderType: string | null
  stopLossOrderType: string | null
  remoteStrategyStatus: string | null
  submitTime: number | null
  filledTime: number | null
  cancelTime: number | null
  createTime: number
}

export interface TradeOrderDetail extends TradeOrderItem {
  exchangeOrderId: string | null
  clientOid: string
  fills: TradeOrderFillItem[]
}

export type TradeOrderListResult = PageResult<TradeOrderItem>

export interface CancelTradeOrderParams {
  tradeOrderId: number | string
  tradePasswordToken?: string
}

export interface FuturesChaseOrderParams {
  tradeOrderId: number | string
  tradePasswordToken?: string
}

export interface FuturesChaseOrderResult {
  tradeOrderId: number
  accountType: 'CLASSIC' | 'UTA'
  side: TradeOrderSide
  oldPrice: string
  newPrice: string
  changed: boolean
  clientOid: string
  exchangeOrderId: string | null
}

export interface TradeOrderStatusPush {
  type: 'ORDER_STATUS'
  tradeOrderId: number
  status: TradeOrderStatus
  filledSize: string | null
  avgPrice: string | null
  fee: string | null
  updateTime: string | null
}

export type FuturesFillDirection = 'OPEN_LONG' | 'OPEN_SHORT' | 'CLOSE_LONG' | 'CLOSE_SHORT'

export type FuturesFillLiquidity = 'TAKER' | 'MAKER' | null

export interface FuturesFillsByTokenParams {
  /** 传入时查询指定币种；省略时查询当前凭证下全部币种 */
  vsTokenId?: number | string
  credentialId?: number
  page?: number
  pageSize?: number
}

export interface FuturesFillByTokenItem {
  time: number | string
  direction: FuturesFillDirection
  symbol: string
  coin: string
  size: string
  price: string
  liquidity: FuturesFillLiquidity
  fee: string
  feeCurrency: string
}

export interface FuturesFillsByTokenResult {
  list: FuturesFillByTokenItem[]
  total: number
}

export type SpotFillDirection = 'BUY' | 'SELL'

export interface SpotFillsByTokenParams {
  vsTokenId?: number | string
  credentialId?: number
  page?: number
  pageSize?: number
}

export interface SpotFillByTokenItem {
  time: number | string | null
  direction: SpotFillDirection | null
  symbol: string
  coin: string | null
  size: string | null
  price: string | null
  liquidity: FuturesFillLiquidity
  fee: string | null
  feeCurrency: string | null
}

/** 现货 / 合约成交明细共用展示结构 */
export type FillByTokenItem = FuturesFillByTokenItem | SpotFillByTokenItem

export interface SpotFillsByTokenResult {
  list: SpotFillByTokenItem[]
  total: number
}
