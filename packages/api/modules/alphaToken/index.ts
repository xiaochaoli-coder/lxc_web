import { alova } from '../../provider'

export function api_pageList(data?: any) {
  return alova.Post('/alpha-token/query/page-list', data)
}

export function api_allChainName(params?: object) {
  return alova.Get<Array<string>>('/alpha-token/query/all-chain-name', { params })
}
