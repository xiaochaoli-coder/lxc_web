import type { PageResult } from '../types/common'
import { alova } from '../../provider'

export function api_vsTokenListPrice(data: any) {
  return alova.Post<any>('/vs-token/listPrice', data)
}

export function api_queryCoin(data: any) {
  return alova.Post<PageResult>('/vs-token/queryCoin', data)
}
