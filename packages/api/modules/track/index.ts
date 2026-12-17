import type { PageQueryParam, PageResult } from '../types/common'
import type { CoinKeywordItem, ExchangeCoinInfo, TagsItem } from './types'
import { alova } from '../../provider'

// 交易所币种信息
export function api_getExchangeCoinInfo(params?: object) {
  return alova.Get<ExchangeCoinInfo>('/track/judge/getExchangeCoinInfo', { params })
}

// 持币成本
export function api_getHoldCost(data: object, options?: object) {
  return alova.Post<any>('/track/judge/coin/getHoldCost', data, options)
}

// 链上持仓
export function api_getHolderPage(data: object) {
  return alova.Post<any>('/track/judge/holder-page', data)
}

// 历史余额
export function api_getBalanceChart(data: object) {
  return alova.Post<any>('/track/judge/balance-chart', data)
}

// 盈亏
export function api_getProfitLossChartData(data: object) {
  return alova.Post<any>('/track/judge/everyday-profit-chart', data)
}

// 持币成本
export function api_getCostChartData(data: object) {
  return alova.Post<any>('/track/judge/holding-cost-chart', data)
}

// 交易数量
export function api_getTransferChartData(data: object) {
  return alova.Post<any>('/track/judge/transfer-chart', data)
}

export function api_searchKeyword(data: PageQueryParam & { search: string }) {
  return alova.Post<PageResult<CoinKeywordItem>>('/track/coin/search-keyword', data)
}

export function api_page(data: any) {
  return alova.Post<any>('/track/signal/page', data)
}

export function api_daily(data: any) {
  return alova.Post<Array<any>>('/track/signal/industry/daily', data)
}

export function api_customSave(data: any) {
  return alova.Post<any>('/track/signal/custom/save', data)
}

export function api_customDelete(params: any) {
  return alova.Post<any>(
    '/track/signal/custom/delete',
    {},
    {
      params
    }
  )
}

export function api_customPage(data: any) {
  return alova.Post<any>('/track/signal/custom/page', data)
}

export function api_customTransPage(data: any) {
  return alova.Post<any>('/track/signal/custom/trans-page', data)
}

export function api_detail(params?: object) {
  return alova.Get<any>('/track/signal/detail', { params })
}

export function api_getAddressProfitPage(params: object) {
  return alova.Get<Array<any>>('/track/judge/coin/getAddressProfitPage', { params })
}

export function api_getCustomSignalConfigList(data: object) {
  return alova.Post<any>('/track/signal/custom/page', data)
}

export function api_delCustomSignal(id: string) {
  return alova.Post<any>('/track/signal/custom/delete', {}, { params: { id } })
}

export function api_getOnChainTrackingList(data: object) {
  return alova.Post<any>('/track/signal/custom/groupPage', data)
}

export function api_getTags(data: object) {
  return alova.Post<PageResult<TagsItem>>('/track/coin-address-tag/pageCoinAddressTag', data)
}

export function api_saveOrUpdateTags(data: object) {
  return alova.Post<any>('/track/coin-address-tag/save', data)
}

export function api_changeTagsStatus(params: { id: string, chain: string, open: boolean }) {
  return alova.Post<any>(`/track/coin-address-tag/change/${params.id}/status`, {}, {
    params: {
      chain: params.chain,
      open: params.open
    }
  })
}

export function api_removeTags(data: { id: string, chain: string }) {
  return alova.Post<any>(`/track/coin-address-tag/remove/${data.id}`, {}, {
    params: {
      chain: data.chain
    }
  })
}

export function api_deleteTags(ids: string[]) {
  return alova.Post<any>(`/track/coin-address-tag/delete`, ids)
}

export function api_thumbsUp(id: number, chain: string) {
  return alova.Post<any>(`/track/coin-address-tag/like/${id}`, {}, { params: { chain } })
}

// 获取k线交易对
export function api_tradeCoinKline(keyword: string) {
  return alova.Get<any>(`/track/judge/getTradeCoinKline`, {
    params: {
      keyword
    }
  })
}

// 导出类型
export type * from './types'
