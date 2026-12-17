import type { PageResult } from '../types/common'

export type TradeApiOperationType = 'transfer_in' | 'transfer_out' | 'buy' | 'sell' | 'fee' | 'other'

/** 1 = 现货 / 2 = 合约 */
export type TradeApiOperationMarketType = 1 | 2

/** 1 = 买 / 2 = 卖 */
export type TradeApiOperationSide = 1 | 2

/** open = 开仓 / close = 平仓；现货为空 */
export type TradeApiOperationTradeSide = 'open' | 'close'

/** 策略类型；普通订单为空 */
export type TradeApiOperationStrategyType = 'TPSL' | 'TRIGGER' | 'TRAILING'

/** 订单来源 */
export type TradeApiOperationOrderSource
  = | 'PLATFORM'
    | 'API'
    | 'WEB'
    | 'APP'
    | 'SYS'
    | 'TPSL'
    | 'FLASH_CLOSE'
    | 'REVERSE'
    | 'UNKNOWN'

/** 成交记录单项 */
export interface TradeApiOperationRecord {
  /** 成交记录 ID */
  id: string
  /** 交易所侧成交 ID */
  fillId: string | null
  /** 关联的平台订单 ID，可跳转订单详情 */
  tradeOrderId: string
  /** 1 = 现货 / 2 = 合约 */
  type: TradeApiOperationMarketType
  /** 交易对，如 BTCUSDT */
  symbol: string
  /** 1 = 买 / 2 = 卖 */
  side: TradeApiOperationSide
  /** 合约开平仓方向；现货为空 */
  tradeSide: TradeApiOperationTradeSide | null
  /** 策略类型；普通订单为空 */
  strategyType: TradeApiOperationStrategyType | string | null
  /** 订单来源 */
  orderSource: TradeApiOperationOrderSource | string | null
  /** 成交价格 */
  fillPrice: string
  /** 成交数量 */
  fillSize: string
  /** 成交额（fillPrice × fillSize） */
  fillAmount: string
  /** 手续费 */
  fee: string | null
  /** 手续费币种 */
  feeCurrency: string | null
  /** 成交时间（ISO 8601 LocalDateTime） */
  fillTime: string
  /** 来源凭证 ID */
  credentialId: string
  /** 来源凭证备注名 */
  credentialLabel: string | null
}
export interface TradeApiOverviewPageResult {
  id: string
  exchange: string
  label: string
  apiKeyMasked: string
  accountType: string
  authMode: string
  status: number
  isDefault: string
  createTime: string
}

export type TradeApiOverviewListResult = PageResult<TradeApiOverviewPageResult, string>
export interface TradeApiSecurityPasswordInfo {
  hasTradePassword: boolean
}
export interface TradeApiIntelligentParsingResult {
  apiKey: string
  secretKey: string
  passphrase: string
}
export interface TradeApiBindParams {
  exchange: string
  label: string
  apiKey: string
  secretKey: string
  passphrase: string
  isDefault: number
}
export interface TradeApiSecurityStatus {
  set: boolean
  status: number | null
}
export interface TradeApiOverviewResult {
  totalUsdt: string
  totalBtc: string
  todayPnlUsdt: string | null
  todayPnlPercent: string | null
  totalPnlUsdt: string | null
  totalPnlPercent: string | null
  dataInsufficient: boolean
}

export interface TradeApiHoldingPageSlice<T> {
  total: number
  list: T[]
}
export interface TradeApiAssetTrendResult {
  snapshotTime: string
  totalUsdt: string
}
/** 合约持仓方向 */
export type TradeApiFuturesHoldSide = 'long' | 'short'

/** 现货持仓单项 */
export interface TradeApiSpotHolding {
  /** 币种符号，如 BTC */
  coin: string
  /** 可用数量 */
  available: string
  /** 冻结数量（挂单中） */
  frozen: string
  /** 总数量（available + frozen） */
  total: string
  /** 按当前价格折算的 USDT 价值 */
  valueUsdt: string
  /** 来源凭证 ID */
  credentialId: number
  /** 来源凭证备注/标签 */
  credentialLabel: string
}

/** 合约持仓单项 */
export interface TradeApiFuturesHolding {
  /** 交易对，如 BTCUSDT */
  symbol: string
  /** 持仓方向：long 多 / short 空 */
  holdSide: TradeApiFuturesHoldSide
  /** 持仓数量 */
  total: string
  /** 可平仓数量 */
  available: string
  /** 未实现盈亏（USDT），负值表示亏损 */
  unrealizedPL: string
  /** 标记价格 */
  markPrice: string
  /** 预估强平价格 */
  liquidationPrice: string
  /** 杠杆倍数 */
  leverage: number
  /** 保证金币种，通常为 USDT */
  marginCoin: string
  /** 来源凭证 ID */
  credentialId: number
  /** 来源凭证备注/标签 */
  credentialLabel: string
}

/**
 * 持仓查询结果
 * spotHoldings：按 valueUsdt 降序排列，数量为 0 的币种已过滤
 */
export interface TradeApiHoldingResult {
  spotHoldings: TradeApiHoldingPageSlice<TradeApiSpotHolding>
  futuresHoldings: TradeApiHoldingPageSlice<TradeApiFuturesHolding>
}

export interface FuturesTokenPositionParams {
  /** 传入时只查对应币种；省略时查询当前凭证下全部合约持仓 */
  vsTokenId?: number | string
  credentialId?: number | string
  productType?: string
}

export interface FuturesHistoryPositionParams {
  vsTokenId?: number | string
  credentialId?: number | string
  productType?: string
}

export type FuturesHistoryPositionMode = 'one_way_mode' | 'hedge_mode'
export type FuturesHistoryMarginMode = 'crossed' | 'isolated'

/** 合约历史持仓单项（最多返回 100 条，无分页） */
export interface FuturesHistoryPositionItem {
  positionId: string
  vsTokenId: string | null
  icon: string | null
  productType: string
  symbol: string
  marginCoin: string | null
  holdSide: TradeApiFuturesHoldSide | null
  positionMode: FuturesHistoryPositionMode | null
  marginMode: FuturesHistoryMarginMode | null
  openAvgPrice: string | null
  closeAvgPrice: string | null
  openTotalPos: string | null
  closeTotalPos: string | null
  realizedPnl: string | null
  netProfit: string | null
  totalFunding: string | null
  openFee: string | null
  closeFee: string | null
  createdTime: string | null
  updatedTime: string | null
}

export interface FuturesTokenPositionItem {
  symbol: string
  icon?: string | null
  marginMode: 'crossed' | 'isolated'
  holdSide: TradeApiFuturesHoldSide
  leverage: number
  accountLeverage?: number | null
  longLeverage?: number | null
  shortLeverage?: number | null
  positionMode?: FuturesHistoryPositionMode | null
  total: string
  positionValueUsdt: string
  averageOpenPrice: string
  margin: string
  realizedPnl: string
  unrealizedPnl: string
  markPrice: string
  maintenanceMarginRate: string
  breakEvenPrice: string
  roi: string
  liquidationPrice: string
  entrusted: string
  available: string
  pricePrecision: number | null
  quantityPrecision: number | null
  fullTakeProfit?: string | null
  fullStopLoss?: string | null
  partialTakeProfit?: string | null
  partialStopLoss?: string | null
  trailingStop?: string | null
  mmrStopLoss?: string | null
}

export type TradePasswordVerifyResult = string | {
  tradePasswordToken?: string
  token?: string
  expireAt?: string
  expireSeconds?: string | number
  expireInSeconds?: string | number
}
/** 成交记录分页结果 */
export interface TradeApiOperationRecordResult {
  list: TradeApiOperationRecord[]
  total: number
}

export interface FastApiStartParams {
  redirectUrl: string
}

export interface FastApiStartResult {
  serialNo: string
  authUrl: string
  expireAt: number
}

export interface FastApiRedirectConfirmParams {
  clientUserId: string
  sign: string
  state: string
}

export interface FastApiStatusResult {
  serialNo: string
  status: string
  failReason: string | null
  credentialId: number | null
  apiKeyMasked: string | null
  authMode: string | null
  accountType: string | null
}
