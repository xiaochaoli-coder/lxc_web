import type * as Types from './types'
import { alova } from '../../provider'

export function api_getTradeTransferAccountTypes() {
  return alova.Get<Types.TradeTransferAccountType[]>('/trade/transfer/account-types')
}

export function api_getTradeTransferAvailable(params: Types.TradeTransferAvailableParams) {
  return alova.Get<Types.TradeTransferAvailableResult>('/trade/transfer/available', { params })
}

export function api_submitTradeTransfer(data: Types.TradeTransferSubmitParams) {
  return alova.Post<Types.TradeTransferSubmitResult>('/trade/transfer/submit', data)
}

export type * from './types'
