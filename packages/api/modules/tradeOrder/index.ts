import type * as Types from './types'
import { alova } from '../../provider'

export function api_getSpotPreOrder(params: Types.SpotPreOrderParams) {
  return alova.Get<Types.SpotPreOrderResult>('/trade/order/spot/pre-order', {
    params,
    shareRequest: false
  })
}

export function api_getFuturesPreOrder(params: Types.FuturesPreOrderParams) {
  return alova.Get<Types.FuturesPreOrderResult>('/trade/order/futures/pre-order', {
    params,
    shareRequest: false
  })
}

export function api_getFuturesMaxOpen(params: Types.FuturesMaxOpenParams) {
  return alova.Get<Types.FuturesMaxOpenResult>('/trade/order/futures/max-open', { params })
}

export function api_postFuturesMaxOpenAvailable(data: Types.FuturesMaxOpenAvailableParams) {
  return alova.Post<Types.FuturesMaxOpenAvailableResult>('/trade/order/futures/max-open-available', data, {
    shareRequest: false
  })
}

export function api_getFuturesOpenCount(params: Types.FuturesOpenCountParams) {
  return alova.Get<Types.FuturesOpenCountResult>('/trade/order/futures/open-count', { params })
}

export function api_getFuturesLiqPrice(params: Types.FuturesLiqPriceParams) {
  return alova.Get<Types.FuturesLiqPriceResult>('/trade/order/futures/liq-price', {
    params,
    shareRequest: false
  })
}

export function api_setFuturesLeverage(data: Types.FuturesSetLeverageParams) {
  return alova.Post<Types.FuturesLeverageInfo>('/trade/order/futures/leverage', data)
}

export function api_getFuturesLeverageInfo(params: Types.FuturesLeverageInfoParams) {
  return alova.Get<Types.FuturesLeverageInfo>('/trade/order/futures/leverage-info', { params })
}

export function api_placeSpotOrder(data: Types.SpotPlaceOrderParams) {
  return alova.Post<Types.PlaceOrderResult>('/trade/order/spot/place', data)
}

export function api_placeFuturesOrder(data: Types.FuturesPlaceOrderParams) {
  return alova.Post<Types.PlaceOrderResult>('/trade/order/futures/place', data)
}

export function api_placeFuturesTpsl(data: Types.FuturesPlaceTpslParams) {
  return alova.Post<Types.FuturesPlaceTpslResult>('/trade/order/futures/place-tpsl', data)
}

export function api_futuresFlashClose(data: Types.FuturesFlashCloseParams) {
  return alova.Post<Types.FuturesFlashCloseResult>('/trade/order/futures/flash-close', data)
}

export function api_futuresReversePrecheck(data: Types.FuturesReversePrecheckParams) {
  return alova.Post<Types.FuturesReversePrecheckResult>('/trade/order/futures/reverse/precheck', data, {
    shareRequest: false
  })
}

export function api_futuresReverse(data: Types.FuturesReverseParams) {
  return alova.Post<Types.FuturesReverseResult>('/trade/order/futures/reverse', data, {
    shareRequest: false
  })
}

export function api_getTradeOrderList(params: Types.TradeOrderListParams) {
  return alova.Get<Types.TradeOrderListResult>('/trade/order/list', { params })
}

export function api_getTradeOrderActive(params: Types.TradeOrderActiveParams) {
  return alova.Get<Types.TradeOrderListResult>('/trade/order/active', { params })
}

export function api_getTradeOrderHistory(params: Types.TradeOrderHistoryParams) {
  return alova.Get<Types.TradeOrderListResult>('/trade/order/history', { params })
}

export function api_getTradeOrderDetail(id: number | string) {
  return alova.Get<Types.TradeOrderDetail>(`/trade/order/detail/${id}`)
}

export function api_cancelTradeOrder(data: Types.CancelTradeOrderParams) {
  return alova.Post<null>('/trade/order/cancel', data)
}

export function api_chaseFuturesOrder(data: Types.FuturesChaseOrderParams) {
  return alova.Post<Types.FuturesChaseOrderResult>('/trade/order/futures/chase', data)
}

export function api_getFuturesFillsByToken(params: Types.FuturesFillsByTokenParams) {
  return alova.Get<Types.FuturesFillsByTokenResult>('/trade/order/futures/fills-by-token', { params })
}

export function api_getSpotFillsByToken(params: Types.SpotFillsByTokenParams) {
  return alova.Get<Types.SpotFillsByTokenResult>('/trade/order/spot/fills-by-token', { params })
}

export type * from './types'
