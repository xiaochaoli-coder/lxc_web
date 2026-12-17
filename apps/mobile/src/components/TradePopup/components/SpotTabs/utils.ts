import type { TradeOrderItem } from '@valulu/api/tradeOrder'
import dayjs from 'dayjs'
import { $b, $t } from '@/utils'

const TPSL_STRATEGY_SUB_TYPES = new Set(['profit_plan', 'loss_plan', 'tpsl'])

export function formatTradeValue(value: string | null | undefined) {
  if (value === null || value === undefined || value === '') return '--'

  return $b(value).toFormat()
}

export function formatTradePrice(value: string | null | undefined) {
  if (value === null || value === undefined || value === '') return '--'

  return $b(value).toPrice()
}

/** 与 PC 委托列表一致：数量、金额和手续费均按交易价格规则展示。 */
export function formatTradeOrderDecimal(value: string | null | undefined) {
  if (value === null || value === undefined || value === '') return '--'

  return $b(value).toPrice()
}

/** 历史仓位价格保留与 PC 表格一致的完整精度。 */
export function formatHistoryPositionPrice(value: string | null | undefined) {
  if (value === null || value === undefined || value === '') return '--'

  return $b(value).toPrice({ ellipsis: false, validNumber: 8 })
}

/** 当前仓位价格保留与 PC 仓位卡片一致的展示精度。 */
export function formatCurrentPositionPrice(value: string | null | undefined) {
  if (value === null || value === undefined || value === '') return '--'

  return $b(value).toPrice({ ellipsis: false, validNumber: 2 })
}

export function formatCurrentPositionLiquidationPrice(value: string | null | undefined) {
  if (value === null || value === undefined || value === '') return '--'

  const price = $b(value)
  if (price.isNaN() || price.lt(0))
    return '--'

  return price.toPrice({ ellipsis: false, validNumber: 2 })
}

export function formatTradeFee(value: string | null | undefined) {
  if (value === null || value === undefined || value === '') return '--'

  return $b(value).abs().toFormat()
}

export function formatOrderTime(value: number | string | null | undefined) {
  if (!value) return '--'

  return dayjs(Number(value)).format('MM/DD HH:mm:ss')
}

export function getOrderTypeLabel(orderType: TradeOrderItem['orderType']) {
  return orderType === 1 ? $t('mock.limitOrder') : $t('mock.marketOrder')
}

export function getSpotSideLabel(side: TradeOrderItem['side']) {
  return side === 1 ? $t('mock.buy') : $t('mock.sell')
}

export function getTradeOrderSideLabel(order: Pick<TradeOrderItem, 'side' | 'tradeSide' | 'tradeType'>) {
  if (order.tradeType === 1)
    return getSpotSideLabel(order.side)

  if (order.tradeSide === 'close')
    return order.side === 1 ? $t('user.tradeDialogCloseShort') : $t('user.tradeDialogCloseLong')

  return order.side === 1 ? $t('user.tradeDialogOpenLong') : $t('user.tradeDialogOpenShort')
}

export function isTpslOrder(
  row: Pick<TradeOrderItem, 'strategySubType' | 'strategyType' | 'orderSource'>
) {
  return (
    TPSL_STRATEGY_SUB_TYPES.has(row.strategySubType ?? '')
    || row.strategyType === 'TPSL'
    || row.orderSource === 'TPSL'
  )
}

export function canCancelOrder(row: TradeOrderItem) {
  return (row.status === 2 || row.status === 3) && !isTpslOrder(row)
}
