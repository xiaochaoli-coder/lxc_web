import type { PageResult } from '../types/common'
import { alova } from '../../provider'

export function api_coinRank(data?: any) {
  return alova.Post('/analysis/crypto/coin-rank', data)
}

export function api_qualityRank(data?: any) {
  return alova.Post('/analysis/coin/quality-rank', data)
}

export function api_getCoinExchangeFlowPageTime(params?: any) {
  return alova.Get<Array<string>>('/analysis/coin/getCoinExchangeFlowPageTime', { params })
}

export function api_getCoinExchangeFlowPage(data?: any) {
  return alova.Post('/analysis/coin/getCoinExchangeFlowPage', data)
}

export function api_getCoinExchangeUpdateDate(params?: any) {
  return alova.Get<string>('/analysis/coin/getCoinExchangeUpdateDate', { params, cacheFor: 0 })
}

export function api_favor(data?: any) {
  return alova.Post('/analysis/crypto/user/favor', data)
}

export function api_getExchangeAssetsList(params?: any) {
  return alova.Get<Array<any>>('/analysis/coin/getExchangeAssetsList', { params })
}

export function api_getExchangeAllFlow(params?: any) {
  return alova.Get<Array<any>>('/analysis/coin/getExchangeAllFlow', { params })
}

export function api_getCoinMessageConfig(params?: any) {
  return alova.Get<any>('/analysis/crypto/user/getCoinMessageConfig', { params })
}

export function api_setCoinMessageConfig(data?: any) {
  return alova.Post<any>('/analysis/crypto/user/setCoinMessageConfig', data)
}

export function api_setCoinContinuedConfig(data?: any) {
  return alova.Post<any>('/analysis/crypto/user/setCoinContinuedConfig', data)
}

export function api_getCoinContinuedConfig(params?: object) {
  return alova.Get<any>('/analysis/crypto/user/getCoinContinuedConfig', { params })
}

export function api_getDayChooseConfig(params?: object) {
  return alova.Get<Array<any>>('/analysis/crypto/user/getDayChooseConfig', { params, cacheFor: 0 })
}

export function api_getDayChooseHistory(data?: any) {
  return alova.Post<PageResult>('/analysis/crypto/user/getDayChooseHistory', data)
}

export function api_setCoinContinuedConfigs(data?: any) {
  return alova.Post('/analysis/crypto/user/setCoinContinuedConfigs', data)
}
