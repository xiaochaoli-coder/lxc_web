import type { PageResult } from '../types/common'
import type { ListChanceConfigRes } from './types'
import { alova } from '../../provider'

export function api_getFundsMovementPage(data?: any) {
  return alova.Post('/chance/getFundsMovementPage', data)
}

export function api_getChangeCoinPage(data?: any) {
  return alova.Post('/chance/getChangeCoinPage', data)
}

export function api_getChangeCoinRiskPage(data?: any) {
  return alova.Post('/chance/getChangeCoinRiskPage', data)
}

export function api_pageUserMessage(data?: any) {
  return alova.Post<PageResult>('/chance/message/pageUserMessage', data)
}

export function api_getFundsMovementMessagePage(data?: any) {
  return alova.Post<PageResult>('/chance/getFundsMovementMessagePage', data)
}

export function api_getFundsMovementHistoryPage(data?: any) {
  return alova.Post('/chance/getFundsMovementHistoryPage', data)
}

export function api_getChanceCoinHistoryPage(data?: any) {
  return alova.Post('/chance/chanceCoinHistoryPage', data)
}

export function api_coinTrackingLog(params?: object) {
  return alova.Get<Array<any>>('/chance/coinTrackingLog', { params })
}

export function api_getChangeCoinUpdateTime(params?: object) {
  return alova.Get<number>('/chance/getChangeCoinUpdateTime', { params, cacheFor: 0 })
}

export function api_getFundsMovementUpdate(params?: object) {
  return alova.Get<{
    pushTime: number
    updateTime: number
  }>('/chance/getFundsMovementUpdate', { params, cacheFor: 0 })
}

export function api_getChanceMassage(data: any) {
  return alova.Post<any>('/chance/message/pageChanceMassageConfig', data)
}

export function api_updateChanceMassage(data: any) {
  return alova.Post('/chance/message/saveChanceMassageConfig', data)
}

// 获取资金流top10
export function api_getTradeCoinTop(params?: object): any {
  return alova.Get('/chance/getTradeCoinTop', {
    params,
    cacheFor: 0
  })
}

// 获取AI资金配置列表
export function api_getAIFundsCoinList(data?: any) {
  return alova.Post<ListChanceConfigRes[]>('/ai-coin/message/config/funds/list', data)
}

// 保存AI资金配置列表
export function api_saveAIFundsCoinList(data?: any) {
  return alova.Post('/ai-coin/message/config/funds/save', data)
}

// 获取AI异动配置列表
export function api_getAIChanceCoinList(data?: any) {
  return alova.Post<ListChanceConfigRes[]>('/ai-coin/message/config/chance/list', data)
}

// 保存AI异动配置列表
export function api_saveAIChanceCoinList(data?: any) {
  return alova.Post('/ai-coin/message/config/chance/save', data)
}

// 获取AI风险配置列表
export function api_getAIRiskCoinList(data?: any) {
  return alova.Post<ListChanceConfigRes[]>('/ai-coin/message/config/risk/list', data)
}

// 保存AI风险配置列表
export function api_saveAIRiskCoinList(data?: any) {
  return alova.Post('/ai-coin/message/config/risk/save', data)
}

export function api_chancePeculiarHistorys(params?: object) {
  return alova.Get<Array<any>>('/chance/chancePeculiarHistorys', { params })
}

export function api_pageHistoryMessage(data?: any) {
  return alova.Post<PageResult>('/chance/message/pageHistoryMessage', data)
}

export function api_getFundsMovementMessageHistoryPage(data?: any) {
  return alova.Post<PageResult>('/chance/getFundsMovementMessageHistoryPage', data)
}

// 保存AI市场分析配置列表
export function api_saveAIMarketAnalysisCoinList(data?: any) {
  return alova.Post('/ai-coin/message/config/market-analysis/save', data)
}
// 导出类型
export type * from './types'
