import type { AnalyticsCollectPayload, AnalyticsCollectResponse, AnalyticsUserPropertiesPayload } from './types'
import { alova } from '../../provider'

export function api_analyticsCollect(data: AnalyticsCollectPayload) {
  return alova.Post<AnalyticsCollectResponse>('/api/analytics/collect', data)
}

export function api_analyticsUserProperties(data: AnalyticsUserPropertiesPayload) {
  return alova.Post<AnalyticsCollectResponse>('/api/analytics/user-properties', data)
}

export type * from './types'
