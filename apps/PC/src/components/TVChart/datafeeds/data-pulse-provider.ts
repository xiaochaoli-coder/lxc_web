import type { RxStomp } from '@stomp/rx-stomp'
import type { KlineType } from '@valulu/enums'
import type { Subscription } from 'rxjs'
import type { Bar, LibrarySymbolInfo, ResolutionString, SubscribeBarsCallback } from '../../../../public/charting_library/charting_library'
import { RxStompState } from '@stomp/rx-stomp'
import { api_klineMissQuery } from '@valulu/api/kline'
import { bufferToggle, filter, from, map, merge, mergeMap, pairwise, share, skipUntil, startWith, switchMap } from 'rxjs'

import { useTVStore } from '@/stores/tv'
import { alignTimestamp } from './helpers'

import stompClient from './stomp'

// 订阅实时数据时，需要从历史数据中获取的字段
interface HistoryProps {
  lastBar?: Bar
  finalTime: number
}

interface Subscriber extends HistoryProps {
  symbolInfo: LibrarySymbolInfo
  resolution: ResolutionString
  onTick: SubscribeBarsCallback
  rxSub?: Subscription
  destination: string
}

export class DataPulseProvider {
  private _stompClient: RxStomp = stompClient
  private _subscribes: Map<string, Subscriber> = new Map()

  constructor() {
  }

  public subscribeBars(
    symbolInfo: LibrarySymbolInfo,
    resolution: ResolutionString,
    onTick: SubscribeBarsCallback,
    listenerGuid: string,
    historyProps: HistoryProps
  ) {
    const [tradePairs, klineType] = symbolInfo.ticker!.split('-')

    const sub: Subscriber = {
      symbolInfo,
      resolution,
      onTick,
      destination: `/kline/${klineType}/${tradePairs}`,
      ...historyProps
    }

    this._subscribes.set(listenerGuid, sub)

    // 通过 http 请求补数据
    const createHttp$ = () =>
      from(
        api_klineMissQuery({ tradePairs, klineType: klineType as KlineType, start: sub.finalTime })
          .then(res => {
            res.forEach(item => this._proceessData(item, sub))
          })
          .catch(err => {
            console.log('http 请求实时数据错误', err)
            return Promise.resolve()
          })
      )

    // 监听 stomp 连接状态变化，重新订阅
    const reconnectTrigger$ = this._stompClient.connectionState$.pipe(
      startWith(RxStompState.CLOSED),
      pairwise(),
      filter(([prev, curr]) => {
        return prev !== RxStompState.OPEN && curr === RxStompState.OPEN
      })
    )

    // 订阅 stomp 实时数据
    sub.rxSub = reconnectTrigger$
      .pipe(
        switchMap(() => {
          const source$ = this._stompClient.watch(sub.destination).pipe(
            map(message => {
              try {
                const data = JSON.parse(message.body)
                return data
              } catch (err) {
                console.log('stomp 实时数据解析错误', err, message.body)
              }
            })
          )
          const http$ = createHttp$().pipe(share())
          const cached$ = source$.pipe(
            bufferToggle(from([null]), () => http$),
            mergeMap(cached => cached)
          )

          const live$ = source$.pipe(skipUntil(http$))

          return merge(cached$, live$)
        })
      )
      .subscribe(data => {
        this._proceessData(data as string[], sub)
      })
  }

  public unsubscribeBars(listenerGuid: string) {
    const sub = this._subscribes.get(listenerGuid)
    if (sub?.rxSub) {
      sub.rxSub.unsubscribe()
      this._subscribes.delete(listenerGuid)
    }
  }

  private _proceessData(data: string[], sub: Subscriber) {
    const time = alignTimestamp(Number(data[0]), sub.resolution)
    if (sub.lastBar && sub.lastBar.time > time) {
      return
    }

    const barData: Bar = {
      time,
      open: Number.parseFloat(data[1]),
      close: Number.parseFloat(data[2]),
      high: Number.parseFloat(data[3]),
      low: Number.parseFloat(data[4]),
      volume: Number.parseFloat(data[5])
    }

    if (sub.lastBar) {
      if (sub.lastBar.time === time) {
        barData.open = sub.lastBar.open
        barData.high = Math.max(sub.lastBar.high, barData.high)
        barData.low = Math.min(sub.lastBar.low, barData.low)
        barData.volume = sub.lastBar.volume! + barData.volume!
      } else {
        barData.open = sub.lastBar.close
        barData.high = Math.max(barData.open, barData.high)
        barData.low = Math.min(barData.open, barData.low)
      }
    }

    const tvStore = useTVStore()

    sub.onTick(barData)
    sub.lastBar = barData

    tvStore.symbolPrice = {
      keyword: Number(sub.symbolInfo.ticker!.split('-')[2]),
      price: barData.close
    }

    sub.finalTime = Number(data[0])
  }
}
