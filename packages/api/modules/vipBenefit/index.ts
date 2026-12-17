import type { PageResult } from '../types/common'
import { alova } from '../../provider'

export function api_pageList(params?: any) {
  return alova.Post<PageResult>('/vip-benefit/search-page', params)
}

export function api_receive(params?: any) {
  return alova.Post('/vip-benefit/receive', params)
}

export function api_getReceivedBenefits() {
  return alova.Get<number>('/vip-benefit/remain-vip-convert-ratio')
}
