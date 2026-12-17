import type { AlertType, CapitalFlow, IntervalType } from '@valulu/enums'

export interface CoinInfo {
  coinName?: string
  symbol: string
  icon: string
  keyword: number | string
  price?: number
  vsTokenId?: string
}

export interface AlertCapitalReq {
  page: number
  pageSize: number
  order: { column: string, asc: boolean }[]
  keyword: string
  type: string
  inflowType: 'INFLOW' | 'VOLUME'
}

export interface AlertCapitalConfig {
  id: number | null
  vsTokenId: string
  symbol: string
  icon: string
  times: string[]
  threshold: number | string
  tradeType: CapitalFlow
  inflowType: 'INFLOW' | 'VOLUME' // 资金流 成交量
  gains: number | string
  decline: number | string
  popUps: boolean
  email: boolean
  status: boolean
}

export interface AlertCapitalItem {
  id: number
  vsTokenId: number
  symbol: string
  icon: string
  times: string[]
  threshold: number
  beginThreshold: string
  tradeType: CapitalFlow
  inflowType: 'INFLOW' | 'VOLUME'
  gains: number
  decline: number
  popUps: boolean
  email: boolean
}

export interface AlertPriceReq {
  page: number
  pageSize: number
  order: { column: string, asc: boolean }[]
  symbol: string
}

export interface AlertPriceItem {
  id: number
  vsTokenId: number
  symbol: string
  icon: string
  timeType: AlertType
  fixed: number
  change: number
  popUps: boolean
  email: boolean
  repeat: boolean
  threshold: string
  interval: IntervalType
  createTime: string
  updateTime: string
  price: string
}

export interface AlertPriceCoin {
  vsTokenId: string
  symbol: string
  icon: string
  coinPriceConfigList: AlertPriceCoinItem[]
}

export interface AlertPriceCoinItem {
  id: string
  price: string
  vsTokenId: string
  symbol: string
  icon: string
  timeType: AlertType
  fixed: string
  change: string
  threshold: string
  popUps: boolean
  email: false
  repeat: string
  status: boolean
  createTime: number
  updateTime: number
  interval: string
}
