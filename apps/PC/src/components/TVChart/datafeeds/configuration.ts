import type { DatafeedConfiguration, ResolutionString } from '../../../../public/charting_library/charting_library'

export const supported_resolutions = [
  '1S',
  '30S',
  '1',
  '3',
  '5',
  '15',
  '30',
  '60',
  '120',
  '240',
  '480',
  '720',
  '1D',
  '3D',
  '1W',
  '1M'
] as ResolutionString[]

export function defaultConfiguration(): DatafeedConfiguration {
  return {
    supported_resolutions,
    supports_marks: true,
    supports_timescale_marks: true,
    supports_time: true
  }
}
