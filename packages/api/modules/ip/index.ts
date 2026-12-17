import type * as Types from './types'
import { alova } from '../../provider'

export function api_getIpFeatures() {
  return alova.Get<Types.IpFeaturesResult>('/ip/features', { cacheFor: 0 })
}

export type * from './types'
