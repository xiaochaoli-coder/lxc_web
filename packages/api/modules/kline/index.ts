import type { KlineType } from '@valulu/enums'
import { alova } from '../../provider'

export function api_serverTime() {
  return alova.Get<string>('/kline/time')
}

export function api_klineHistory(params: { tradePairs: string, klineType: KlineType, bucketType: string, end?: number, size?: number }) {
  if (/^\d+$/.test(params.bucketType)) {
    params.bucketType += 'M'
  }

  return alova.Post<any>('/kline/history', {
    tradePairs: params.tradePairs,
    klineType: params.klineType,
    bucketType: params.bucketType,
    end: params.end ? params.end * 1000 : undefined,
    size: params.size
  })
}

export function api_klineMissQuery(data: { tradePairs: string, klineType: KlineType, start: number }) {
  return alova.Post<string[][]>('/kline/missQuery', data)
}
