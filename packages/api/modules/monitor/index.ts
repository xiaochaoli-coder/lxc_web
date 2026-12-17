import type { PageResult } from '../types/common'
import type { AlertCapitalConfig, AlertCapitalItem, AlertCapitalReq } from './types'
import { alova } from '../../provider'

export function api_getBinanceCoins(data: object) {
  return alova.Post<PageResult<any>>('/monitor/message/coin/page', data)
}

// 保存资金流预警
export function api_saveCapitalFlowAlert(data: AlertCapitalConfig) {
  return alova.Post('/monitor/message/inflow-config/save', data)
}

// 获取资金流预警
export function api_getCapitalFlowAlert(data: AlertCapitalReq) {
  return alova.Post<{ list: AlertCapitalItem[], total: number }>('/monitor/message/inflow-config/page', data)
}

// 删除资金流预警
export function api_deleteCapitalFlowAlert(id: number) {
  return alova.Post(`/monitor/message/inflow-config/delete/${id}`)
}

// 保存价格预警
export function api_savePriceAlert(data: any) {
  return alova.Post('/monitor/message/price-config/save', data)
}

// 获取价格预警
export function api_getPriceAlert(data: any) {
  return alova.Post<any>('/monitor/message/price-config/page', data)
}

// 删除价格预警
export function api_deletePriceAlert(id: number) {
  return alova.Post(`/monitor/message/price-config/delete/${id}`)
}

// 获取价格预警币种(new)
export function api_getPriceAlertCoin(data: object) {
  return alova.Post<any>('/monitor/message/price-config/coinPage', data)
}

// 获取资金流预警币种(new)
export function api_getCapitalFlowAlertCoin(data: object) {
  return alova.Post<any>('/monitor/message/inflow-config/coinPage', data)
}

// 删除价格预警币种
export function api_deleteCoinPriceConfigByVsToken(params: { vsTokenId: string }) {
  return alova.Get(`/monitor/message/price-config/delete/token`, { params })
}

// 删除资金流预警币种
export function api_deleteCoinInflowConfigByVsToken(params: { vsTokenId: string, inflowType: 'INFLOW' | 'VOLUME' }) {
  return alova.Get(`/monitor/message/inflow-config/delete/token`, { params })
}

// 删除代币大额交易预警
export function api_deleteSignalCustomByToken(params: { keyword: string }) {
  return alova.Get(`/track/signal/custom/delete/token`, { params })
}

// 删除地址大额转账预警
export function api_deleteSignalCustomByAddress(params: { address: string }) {
  return alova.Get(`/track/signal/custom/delete/address`, { params })
}

// 导出类型
export type * from './types'
