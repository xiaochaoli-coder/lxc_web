import type { AIGEMsType } from '@valulu/enums'
import type { TradeFuturesSymbolItem, TradeMarketSymbolItem } from './types'
import { alova } from '../../provider'

export function api_getChangeCoinPage(data: any) {
  return alova.Post('/trade/getChangeCoinPage', data)
}

export function api_getFilterTreadCoinPage(data: any) {
  return alova.Post<any>('/trade/filterTreadCoin', data)
}

export function api_getTradePageTime(params?: any) {
  return alova.Get<Array<string>>('/trade/getTradePageTime', {
    params,
    cacheFor: 60 * 10 * 1000
  })
}

export function api_getTimeTradePage(data: any) {
  return alova.Post('/trade/getTimeTradePage', data)
}

export async function api_getCoinTrade(params: object) {
  return alova.Get<any>('/trade/getCoinTrade', {
    params,
    cacheFor: 3 * 1000
  })
}

export function api_saveCustomFilter(data: object) {
  return alova.Post('/trade/coin/saveCoinCustomFilter', data)
}

export function api_deleteCustomFilter(id: string) {
  return alova.Get(`/trade/coin/delete/${id}`)
}

export function api_getTradeUpdateDate(params: object) {
  return alova.Get<string>(`/trade/getTradeUpdateDate`, {
    params,
    cacheFor: 0
  })
}

export function api_getCustomTreadCoinPage(data: any) {
  return alova.Post<any>('/trade/getCustomTreadCoinPage', data)
}

export function api_timeParticleTradeTage(params?: object) {
  return alova.Post<Array<any>>('/trade/timeParticleTradeTage', {}, { params })
}

export function api_getCoinTradeInflow(params: object) {
  return alova.Get<any>('/trade/getCoinTradeInflow', { params, cacheFor: 0 })
}

// 获取资金流历史数据
export function api_fundTradeHistoryTotal(data: any, option?: object): any {
  return alova.Post('/trade/fundTradeHistoryTotal', data, option)
}

// 获取所有币
export function api_getTradeSymbol(data: any): any {
  return alova.Post('/trade/getTradeSymbol', data)
}

export function api_getTradeMarketSymbols(params?: { quoteCoin?: string, symbol?: string, vsTokenId?: number | string }) {
  return alova.Get<TradeMarketSymbolItem[]>('/trade/market/symbols', {
    params
  })
}

export function api_getTradeFuturesSymbols(params?: { productType?: string, symbol?: string, vsTokenId?: number | string }) {
  return alova.Get<TradeFuturesSymbolItem[]>('/trade/market/futures-symbols', {
    params
  })
}

// 获取所有板块
export function api_getAllTagName(): any {
  return alova.Get('/trade/getAllTagName')
}

// 获取板块数据下币种数据
export function api_getTagCoinTradeHistory(data?: any): any {
  return alova.Post('/trade/getTagCoinTradeHistory', data)
}

// 获取资金市值比
export function api_getMaxInflowMarketCap(data: any): any {
  return alova.Post('/trade/getMaxInflowMarketCap', data)
}

export function api_getCustomFilter(params: { type: AIGEMsType }): any {
  return alova.Get('/trade/coin/getCoinCustomFilter', { params })
}

// 导出类型
export type * from './types'
