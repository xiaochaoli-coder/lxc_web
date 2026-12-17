import { alova } from '../../provider'

export function api_overview(params?: object) {
  return alova.Get<any>('/index/overview', { params })
}
