import { alova } from '../../provider'

export function api_getPriceTrendKLineHistory(data: object) {
  return alova.Post<any>('/market/price/kline', data)
}

/** 大盘分析最新一条；data 结构以后端为准 */
export function api_getMarketAnalysisLatest() {
  return alova.Get<any>('/market/analysis/latest')
}
