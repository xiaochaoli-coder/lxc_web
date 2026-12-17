import type {
  StrategyDetailParams,
  StrategyDetailResult,
  StrategyPageParams,
  StrategyPageResult,
  StrategyPageSummary
} from './types'
import { alova } from '../../provider'

export function api_getStrategyPage(data: StrategyPageParams) {
  return alova.Post<StrategyPageResult<StrategyPageSummary>>('/strategy/page', data)
}

export function api_getStrategyDetail(params: StrategyDetailParams) {
  return alova.Get<StrategyDetailResult>('/strategy/detail', { params })
}

export type * from './types'
