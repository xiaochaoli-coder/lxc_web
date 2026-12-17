import type { ResolutionString } from '../../../../public/charting_library/charting_library'
import dayjs from 'dayjs'
import isoWeek from 'dayjs/plugin/isoWeek'
import utc from 'dayjs/plugin/utc'

dayjs.extend(utc)
dayjs.extend(isoWeek)

export function formatResolution(resolution: ResolutionString): string {
  // 纯数字：分钟或小时
  if (/^\d+$/.test(resolution)) {
    const minutes = Number(resolution)
    if (minutes % 60 === 0) {
      const hours = minutes / 60
      return `${hours}h`
    } else {
      return `${minutes}m`
    }
  }

  // 月线
  if (resolution.endsWith('M')) {
    return resolution.replace('M', '_m')
  }

  return resolution.toLocaleLowerCase()
}

export function resolutionToSeconds(resolution: ResolutionString): number {
  const unit = resolution.slice(-1).toUpperCase()
  const value = Number.parseInt(resolution)

  // 秒级
  if (unit === 'S') {
    return value
  }

  // 特殊单位
  const map: Record<string, number> = {
    D: 86400,
    W: 604800,
    M: 2592000
  }

  // 单位是 D / W / M
  if (map[unit]) {
    return value * map[unit]
  }

  // 默认单位是分钟（不带字母）
  if (!Number.isNaN(Number(resolution))) {
    return Number(resolution) * 60
  }

  throw new Error(`Unsupported resolution: ${resolution}`)
}

export function alignTimestamp(timestamp: number, resolution: string): number {
  resolution = formatResolution(resolution as ResolutionString)

  let time = dayjs.utc(timestamp)
  let aligned: number = timestamp
  // 分钟线
  if (/^\d+m$/.test(resolution)) {
    const minutes = Number.parseInt(resolution)
    aligned = Math.floor(timestamp / (minutes * 60 * 1000)) * minutes * 60 * 1000

    // 小时线
  } else if (/^\d+h$/i.test(resolution)) {
    const hours = Number.parseInt(resolution.toLowerCase().replace('h', ''), 10)
    aligned = Math.floor(timestamp / (hours * 60 * 60 * 1000)) * hours * 60 * 60 * 1000

    // 日线
  } else if (/^\d+d$/i.test(resolution)) {
    time = time.startOf('day')
    aligned = time.valueOf()

    // 周线 (仅支持一周)
  } else if (/^\d+w$/i.test(resolution)) {
    time = time.startOf('isoWeek')
    aligned = time.valueOf()

    // 月线(仅支持一月)
  } else if (/^\d+_m$/i.test(resolution)) {
    time = time.startOf('month')
    aligned = time.valueOf()
  }
  return aligned
}

export function addBarsTime(
  alignedTimestamp: number,
  resolution: string,
  num: number
): number {
  resolution = formatResolution(resolution as any)

  const time = dayjs.utc(alignedTimestamp)

  // --- 分钟线 ---
  if (/^\d+m$/.test(resolution)) {
    const minutes = Number.parseInt(resolution)
    return alignedTimestamp + num * minutes * 60 * 1000
  }

  // --- 小时线 ---
  if (/^\d+h$/.test(resolution)) {
    const hours = Number.parseInt(resolution)
    return alignedTimestamp + num * hours * 60 * 60 * 1000
  }

  // --- 日线 ---
  if (/^\d+d$/i.test(resolution)) {
    return time.add(num, 'day').startOf('day').valueOf()
  }

  // --- 周线 ---
  if (/^\d+w$/i.test(resolution)) {
    // isoWeek：以周一为起点
    return time.add(num, 'week').startOf('isoWeek').valueOf()
  }

  // --- 月线 ---
  if (/^\d+_m$/i.test(resolution)) {
    return time.add(num, 'month').startOf('month').valueOf()
  }

  return alignedTimestamp
}
