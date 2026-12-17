import type { PageQueryParam, PageResult } from '../types/common'
import { alova } from '../../provider'

export type RebateType
  = 'API_TRADING_REBATE'
    | 'FRIEND_TRADING_REBATE'
    | 'FRIEND_SUBSCRIPTION_REBATE'

export interface CommissionInfo {
  totalCommission: string
  directRate: string
  indirectRate: string
  amount: string
  freeze: string
  balance: string
  tradeTotal?: string
  tradeAvailable?: string
  tradeYesterday?: string
  bitgetBound?: boolean
}

export interface SubscriptionRebateRecord {
  email?: string
  address?: string
  amount?: string
  rate?: string | number
  createTime?: string | number | Date
}

export interface TradingRebateRecord {
  settleDate?: string | number | Date
  email?: string
  tradeVolume?: string
  amount?: string
  token?: string
  rate?: string | number
  createTime?: string | number | Date
}

export interface RebateOverviewComposition {
  apiTradingAmount: number
  friendTradingAmount: number
  friendSubscriptionAmount: number
}

export interface RebateOverview {
  availableAmount: number
  withdrawnAmount: number
  totalAmount: number
  composition: RebateOverviewComposition
}

export interface RebateCategoryStatistics {
  monthlyIncome: number
  totalAmount: number
  rate: number
}

export interface RebateStatistics {
  apiTrading: RebateCategoryStatistics
  friendTrading: RebateCategoryStatistics
  friendSubscription: RebateCategoryStatistics
}

export interface RebateRecord {
  settleDate?: string | null
  username?: string | null
  amount: number
  token: string
  rate: number
  tradeAmount?: number | null
  createTime: string | number | Date
}

export interface RebateRecordsPageQuery extends PageQueryParam {
  type: RebateType
}

/** @deprecated 旧订阅返佣分页，新版页面请用 api_getRebateRecordsPage */
export function api_getCommissionPage(data: PageQueryParam) {
  return alova.Post<PageResult<SubscriptionRebateRecord>>('/commission/pageProviderCommission', data)
}

/** @deprecated 旧交易返佣分页，新版页面请用 api_getRebateRecordsPage */
export function api_getTradingRebatePage(data: PageQueryParam) {
  return alova.Post<PageResult<TradingRebateRecord>>('/commission/pageTradingRebate', data)
}

/** @deprecated 旧返佣总览，新版页面请用 api_getRebateOverview */
export function api_getCommission() {
  return alova.Get<CommissionInfo>('/commission/getCommission')
}

export function api_getCommissionRule() {
  return alova.Get<any>('/commission/getCommissionRule')
}

export function api_getRebateOverview() {
  return alova.Get<RebateOverview>('/commission/overview')
}

export function api_getRebateStatistics() {
  return alova.Get<RebateStatistics>('/commission/statistics')
}

export function api_getRebateRecordsPage(data: RebateRecordsPageQuery) {
  return alova.Post<PageResult<RebateRecord>>('/commission/records/page', data)
}
