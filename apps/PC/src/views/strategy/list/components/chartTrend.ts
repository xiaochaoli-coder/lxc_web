export interface ChartTrendPoint {
  nav: number
  rawNav: string
  timestamp: number
}

export function mergeChartTrend(
  backtestData: ChartTrendPoint[],
  liveData: ChartTrendPoint[]
): ChartTrendPoint[] {
  const firstLivePoint = liveData[0]

  if (!firstLivePoint)
    return backtestData

  if (!backtestData.length)
    return liveData

  const backtestBeforeLive = backtestData.filter(point => point.timestamp < firstLivePoint.timestamp)
  const lastBacktestPoint = backtestBeforeLive.at(-1)

  if (!lastBacktestPoint)
    return liveData

  return [
    ...backtestBeforeLive,
    {
      ...firstLivePoint,
      timestamp: lastBacktestPoint.timestamp
    },
    ...liveData
  ]
}
