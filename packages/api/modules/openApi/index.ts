import type * as Types from './types'
import { alova } from '../../provider'

export function api_getOpenApiProducts() {
  return alova.Get<{ productList: Types.OpenApiProduct[] }>('/vs-order/open-api-credit/product-choose-page')
}

export function api_createOpenApiOrder(data: any) {
  return alova.Post<Types.CreateOrderRes>('/vs-order/open-api-credit/create', data)
}

export type * from './types'
