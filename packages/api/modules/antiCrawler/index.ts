import type { AntiCrawlerReportPayload } from './types'
import { alova } from '../../provider'

export function api_antiCrawlerReport(data: AntiCrawlerReportPayload) {
  return alova.Post<null>('/risk/anti-crawler/frontend-behavior/report', data)
}

export type * from './types'
