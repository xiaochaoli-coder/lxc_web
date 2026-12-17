import type { AlovaSuccessEvent } from 'alova/client'
import { analytics } from './index'

export function getTrackApiUrl(trackApi: (...args: Array<any>) => any) {
  const regExpMatchArray = trackApi.toString().match(/alova\.(Get|Post|Put|Delete)\((["`])(.*?)\2/)
  if (!regExpMatchArray) return
  const [, , , apiUrl] = regExpMatchArray
  return apiUrl
}

export function getDuration(end: number, start = Date.now()) {
  let duration = Number.parseFloat(((start - end) / 1000).toFixed(3))

  if (duration > 86400) {
    duration = 86400
  } else if (duration < 0) {
    duration = 0
  }

  return duration
}

export function trackAlovaHook(res: AlovaSuccessEvent<any, []>, urlPath: string) {
  const [, apiUrl, params, data] = JSON.parse(res.method.key) || []
  if (!apiUrl) return

  analytics.track('api_query', {
    api: apiUrl,
    query_params: getTrackQueryParams(params),
    query_data: getTrackQueryParams(data),
    url_path: urlPath
  })
}

const trackQueryParamsKeys = [
  'time',
  'timeParticle',
  'type',
  'keyword',
  'tradeType',
  'maxPercent',
  'minPercent',
  'coinKLineEnum',
  'search'
]

export function getTrackQueryParams<T extends Record<string, any>>(queryParams: T): Record<string, string> {
  if (typeof queryParams !== 'object' || queryParams === null) return {}
  const result: Record<string, string> = {}
  Object.keys(queryParams).forEach(key => {
    if (!queryParams[key]) return
    if (!trackQueryParamsKeys.includes(key)) return
    result[key] = queryParams[key].toString()
  })
  return camelToSnake(result)
}

function camelToSnake<T extends Record<string, any>>(obj: T): Record<string, any> {
  if (typeof obj !== 'object') return {}

  const result: Record<string, any> = {}

  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      const newKey = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`)
      result[newKey] = typeof obj[key] === 'object' ? camelToSnake(obj[key]) : obj[key]
    }
  }

  return result
}
