import type { AIGEMsType } from '@valulu/enums'

export interface FilterT {
  // 币价
  priceBegin?: number
  priceEnd?: number

  // 币价涨跌幅
  percentChange?: string // 时间
  percentChangeBegin?: number
  percentChangeEnd?: number
  percentChangeCount?: number // 前后50中的50
  percentChangeAcs?: boolean // 前后50的前后

  // 市值
  marketCapBegin?: number
  marketCapEnd?: number
  marketCapCount?: number // 市值个数 前后50中的50
  marketCapAcs?: boolean // 前后 前后50的前后

  // 净流入
  inflow?: string // 时间
  inflowBegin?: number
  inflowEnd?: number
  inflowCount?: number
  inflowAcs?: boolean

  // 成本
  costBegin?: number
  costEnd?: number

  // 交易量
  volume?: string
  volumeBegin?: number
  volumeEnd?: number
  volumeCount?: number
  volumeAcs?: boolean

  // 偏离度
  deviationBegin?: number
  deviationEnd?: number

  // 持仓成本变化（天）
  costChangeBegin?: number
  costChangeEnd?: number

  // 流通率
  circulationRateBegin?: number
  circulationRateEnd?: number

  [key: string]: string | number | undefined | boolean
}

export interface FilterParamsT {
  type: AIGEMsType
  id: string
  name: string
  remark: string
  filter: FilterT
}

export interface TradeMarketSymbolItem {
  symbol: string
  baseCoin: string
  quoteCoin: string
  baseVsTokenId: number | null
  baseVsTokenSymbol: string | null
  baseVsTokenIcon: string | null
  minTradeAmount: string | null
  minTradeUsdt: string | null
  pricePrecision: number | null
  quantityPrecision: number | null
}

export interface TradeFuturesSymbolItem {
  productType: string
  symbol: string
  baseCoin: string
  quoteCoin: string
  baseVsTokenId: number | null
  baseVsTokenSymbol: string | null
  baseVsTokenIcon: string | null
  minTradeNum: string | null
  minTradeUsdt: string | null
  pricePrecision: number | null
  quantityPrecision: number | null
  priceEndStep: string | null
  sizeMultiplier: string | null
  minLever: string | null
  maxLever: string | null
  openCostUpRatio: string | null
  feeRateUpRatio: string | null
  symbolType: string | null
  deliveryTime: string | null
}
