import { alova } from '../../provider'
// import type * as UserTypes from './types';

export function api_getPriceChart(config: any) {
  return alova.Get<any>('/flux/coin/priceChart', config)
}

export function api_getExchangeFlowDetail(params: object) {
  return alova.Post<any>('/analysis/coin/exchange-flow-detail', {}, { params })
}

// 导出类型
export type * from './types'
