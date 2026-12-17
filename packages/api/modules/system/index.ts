import type { PageResult } from '../types/common'
import { alova } from '../../provider'

export function api_getMaintenanceNotices(params?: object) {
  return alova.Get<boolean>('/system/config/status/getMaintenanceNotices', { params, cacheFor: 0 })
}

export function api_pageSystemAnnouncements(data?: any) {
  return alova.Post<PageResult>('/system/announcements/pageSystemAnnouncements', data)
}

export function api_pageMessage(data?: any) {
  return alova.Post('/system/announcements/pageMessage', data)
}
