export interface AnalyticsEvent {
  eventId: string
  name: string
  eventTime?: number
  params?: Record<string, unknown>
}

export interface AnalyticsCollectPayload {
  clientId: string
  sessionId: string
  events: AnalyticsEvent[]
  deviceId?: string
  appVersion?: string
  platform?: string
  country?: string
}

export type UserPropertyOperation = 'userSet' | 'userSetOnce'

export interface AnalyticsUserPropertiesPayload {
  clientId: string
  operation: UserPropertyOperation
  properties: Record<string, unknown>
  deviceId?: string
  appVersion?: string
  platform?: string
  country?: string
}

export interface AnalyticsCollectResponse {
  requestId: string
  acceptedCount: number
}
