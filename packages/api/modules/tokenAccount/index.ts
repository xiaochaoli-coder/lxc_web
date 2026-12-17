import { alova } from '../../provider'

export function api_findOneTokenAccount(params?: object) {
  return alova.Get<any>('/tokenAccount/findOneTokenAccount', { params, cacheFor: 0 })
}
