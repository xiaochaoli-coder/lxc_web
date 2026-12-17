import type { KlineType } from '@valulu/enums'
import type { Bar, HistoryMetadata, LibrarySymbolInfo, PeriodParams, ResolutionString } from '../../../../public/charting_library/charting_library'
import { api_klineHistory } from '@valulu/api/kline'
import { formatResolution } from './helpers'

export type PeriodParamsWithOptionalCountback = Omit<PeriodParams, 'countBack'> & { countBack?: number }

interface GetBarsResult {
  bars: Bar[]
  meta: HistoryMetadata
}

type ResolutionRequestTimes = Record<ResolutionString, number | undefined>

interface SymbolHistoryInfo {
  ticker: string // symbolInfo.ticker
  lastBar?: Bar
  finalTime: number
  resolutionRequestTimes: ResolutionRequestTimes // 记录每个分辨率窗口的最后请求时间
}

export class HistoryProvider {
  private _maxDataCount = 1000

  public symbolHistoryInfoMap: Map<string, SymbolHistoryInfo> = new Map([])

  constructor() { }

  getBars(symbolInfo: LibrarySymbolInfo, resolution: ResolutionString, periodParams: PeriodParams, endTime?: number) {
    let symbolHistoryInfo = this.symbolHistoryInfoMap.get(symbolInfo.ticker!)

    if (!symbolHistoryInfo) {
      symbolHistoryInfo = {
        ticker: symbolInfo.ticker!,
        lastBar: undefined,
        finalTime: 0,
        resolutionRequestTimes: {}
      }

      this.symbolHistoryInfoMap.set(symbolInfo.ticker!, symbolHistoryInfo)
    }

    return new Promise<GetBarsResult>((resolve, reject) => {
      // 首次请求时，如果指定了 endTime，则使用 endTime 作为请求结束时间
      if (periodParams.firstDataRequest) {
        symbolHistoryInfo.resolutionRequestTimes[resolution] = endTime
      }

      const [tradePairs, klineType] = symbolInfo.ticker!.split('-')

      api_klineHistory({
        tradePairs,
        klineType: klineType as KlineType,
        bucketType: formatResolution(resolution),
        end: symbolHistoryInfo.resolutionRequestTimes[resolution],
        size: Math.min(periodParams.countBack || this._maxDataCount, this._maxDataCount)
      })
        .then(res => {
          const data = res.kline.reverse().map((item: any) => {
            return {
              time: Number(item[0]),
              open: Number.parseFloat(item[1]),
              close: Number.parseFloat(item[2]),
              high: Number.parseFloat(item[3]),
              low: Number.parseFloat(item[4]),
              volume: Number.parseFloat(item[5])
            }
          })

          if (periodParams.firstDataRequest) {
            symbolHistoryInfo.lastBar = data[data.length - 1]
            symbolHistoryInfo.finalTime = res.lastDate
          }

          symbolHistoryInfo.resolutionRequestTimes[resolution] = data[0]?.time / 1000

          resolve({
            bars: data,
            meta: {
              noData: data.length === 0
            }
          })
        })
        .catch(reject)
    })
  }
}
