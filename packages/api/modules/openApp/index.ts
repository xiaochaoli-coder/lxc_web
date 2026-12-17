import { alova } from '../../provider'

export function api_list(data?: any) {
  return alova.Post<Array<any>>('/open-app/list', data)
}

export function api_create(data?: any) {
  return alova.Post<Record<string, any>>('/open-app/create', data)
}

export function api_enable(params?: object) {
  return alova.Put('/open-app/enable', {}, { params })
}

export function api_disable(params?: object) {
  return alova.Put('/open-app/disable', {}, { params })
}

export function api_delete(params?: object) {
  return alova.Delete('/open-app/delete', {}, { params })
}

export function api_tokenUseChart(data: object) {
  return alova.Post<Array<{
    consumeAmount: string
    consumeCount: number
    statDate: string
  }>>('/open-credit-consume/stat/search', data, { shareRequest: false })
}

export function api_getTokenBalance() {
  return alova.Get<any>('/open-credit/balance/query')
}

export function api_getTokenDetailList(data: object) {
  return alova.Post<Array<any>>('/open-credit/bucket/page', data)
}

export function api_getTokenFlowList(data: object) {
  return alova.Post<Array<any>>('/open-credit/bucket/flow/page', data)
}
