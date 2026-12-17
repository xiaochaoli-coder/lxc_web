import type { TradeOrderItem, TradeOrderStatus, TradeOrderStatusPush } from '@valulu/api/tradeOrder'
import { TradeOrderStatus as TradeOrderStatusEnum } from '@valulu/enums'

const TERMINAL_STATUSES: TradeOrderStatus[] = [
  TradeOrderStatusEnum.FILLED,
  TradeOrderStatusEnum.CANCELLED,
  TradeOrderStatusEnum.REJECTED
]

export function isTerminalTradeOrderStatus(status: TradeOrderStatus) {
  return TERMINAL_STATUSES.includes(status)
}

export function resolveTradeOrderStatusDesc(status: TradeOrderStatus) {
  const keyMap: Record<TradeOrderStatus, string> = {
    [TradeOrderStatusEnum.PENDING]: 'user.tradeOrderStatusPending',
    [TradeOrderStatusEnum.SUBMITTING]: 'user.tradeOrderStatusSubmitting',
    [TradeOrderStatusEnum.SUBMITTED]: 'user.tradeOrderStatusSubmitted',
    [TradeOrderStatusEnum.PARTIAL_FILLED]: 'user.tradeOrderStatusPartialFilled',
    [TradeOrderStatusEnum.FILLED]: 'user.tradeOrderStatusFilled',
    [TradeOrderStatusEnum.CANCEL_PENDING]: 'user.tradeOrderStatusCancelPending',
    [TradeOrderStatusEnum.CANCELLED]: 'user.tradeOrderStatusCancelled',
    [TradeOrderStatusEnum.REJECTED]: 'user.tradeOrderStatusRejected',
    [TradeOrderStatusEnum.UNKNOWN_NEED_CONFIRM]: 'user.tradeOrderStatusUnknownNeedConfirm',
    [TradeOrderStatusEnum.CHANGING]: 'user.tradeOrderStatusChanging'
  }

  const key = keyMap[status]
  if (!key)
    return '--'

  const translated = $t(key)
  return translated === key ? '--' : translated
}

export function patchTradeOrderItem(row: TradeOrderItem, push: TradeOrderStatusPush): TradeOrderItem {
  return {
    ...row,
    status: push.status,
    statusDesc: resolveTradeOrderStatusDesc(push.status),
    filledSize: push.filledSize ?? row.filledSize,
    avgPrice: push.avgPrice ?? row.avgPrice,
    fee: push.fee ?? row.fee
  }
}
