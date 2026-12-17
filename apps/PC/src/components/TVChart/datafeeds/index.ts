import type {
  Bar,
  DatafeedErrorCallback,
  GetMarksCallback,
  HistoryCallback,
  IBasicDataFeed,
  LibrarySymbolInfo,
  Mark,
  OnReadyCallback,
  PeriodParams,
  ResolutionString,
  ResolveCallback,
  ServerTimeCallback,
  SubscribeBarsCallback,
  SymbolResolveExtension
} from '../../../../public/charting_library'

import { api_serverTime } from '@valulu/api/kline'
import { api_tradeCoinKline } from '@valulu/api/track'

import { defaultConfiguration } from './configuration'
import { DataPulseProvider } from './data-pulse-provider'
import { HistoryProvider } from './history-provider'
import { getSymbolInfo } from './symbol'

type HistoryLoadedCallback = (data: Bar[]) => void

export default class DataFeed implements IBasicDataFeed {
  private readonly _historyProvider: HistoryProvider = new HistoryProvider()
  private readonly _dataPulseProvider: DataPulseProvider = new DataPulseProvider()
  public historyLoadedCallback?: HistoryLoadedCallback

  static getMarksCallback: GetMarksCallback<Mark>

  constructor(historyLoadedCallback?: HistoryLoadedCallback) {
    this.historyLoadedCallback = historyLoadedCallback
  }

  public onReady(callback: OnReadyCallback) {
    Promise.resolve().then(() => callback(defaultConfiguration()))
  }

  public resolveSymbol(
    symbolName: string,
    onSymbolResolvedCallback: ResolveCallback,
    onResolveErrorCallback: DatafeedErrorCallback,
    extension?: SymbolResolveExtension
  ) {
    api_tradeCoinKline(symbolName).then(res => {
      if (!res || res.length === 0) {
        onResolveErrorCallback('没有找到交易对')
        return
      }

      const { tradePairs, klineType } = res[0]
      onSymbolResolvedCallback(getSymbolInfo({
        name: tradePairs,
        ticker: `${tradePairs}-${klineType}-${symbolName}`, // 交易对-时间间隔-keyword
        description: tradePairs
      }))
    }).catch(() => {
      onResolveErrorCallback('Symbol not found')
    })
  }

  public searchSymbols() { }

  public getServerTime(callback: ServerTimeCallback): void {
    api_serverTime().then(res => {
      callback(Number(res) / 1000)
    })
  }

  public getBars(
    symbolInfo: LibrarySymbolInfo,
    resolution: ResolutionString,
    periodParams: PeriodParams,
    onResult: HistoryCallback,
    onError: DatafeedErrorCallback
  ): void {
    this._historyProvider
      .getBars(symbolInfo, resolution, periodParams)
      .then(result => {
        onResult(result.bars, result.meta)

        if (periodParams.firstDataRequest && this.historyLoadedCallback && result.bars.length) {
          this.historyLoadedCallback(result.bars)
        }
      })
      .catch(onError)
  }
  
  public getMarks(symbolInfo: LibrarySymbolInfo, from: number, to: number, onDataCallback: GetMarksCallback<Mark>, resolution: ResolutionString) {
    console.log('getMarks', symbolInfo, from, to, resolution)
    // 缓存回调函数
    DataFeed.getMarksCallback = onDataCallback
  }

  public subscribeBars(symbolInfo: LibrarySymbolInfo, resolution: ResolutionString, onTick: SubscribeBarsCallback, listenerGuid: string, onResetCacheNeededCallback: () => void) {
    const symbolHistoryInfo = this._historyProvider.symbolHistoryInfoMap.get(symbolInfo.ticker!)

    this._dataPulseProvider.subscribeBars(symbolInfo, resolution, onTick, listenerGuid, {
      lastBar: symbolHistoryInfo?.lastBar,
      finalTime: symbolHistoryInfo?.finalTime || 0
    })
  }

  public unsubscribeBars(listenerGuid: string) {
    this._dataPulseProvider.unsubscribeBars(listenerGuid)
  }
}
