import type { PageResult } from '../types/common'
import type * as Types from './types'
import { alova } from '../../provider'

export function api_queryCoin(params?: object) {
  return alova.Get<Types.QueryCoin>('/cmc/queryCoin', { params })
}

export function api_coinChainPage(data: object) {
  return alova.Post<PageResult<Types.ChainCoin>>('/cmc/coin/chain/page', data)
}

// 导出类型
export type * from './types'
