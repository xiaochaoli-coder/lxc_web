import type { TradeOrderItem, TradeOrderType } from '@valulu/api/tradeOrder'
import type { Column } from '@/components/Table'
import { TradeOrderStatus } from '@valulu/enums'
import Tag from '@/components/Tag'
import { $b } from '@/utils'
import { renderLongDate } from '@/utils/tableColumnRender'
import { resolveTradeOrderStatusDesc } from '../../utils/tradeOrderWs'

const TP_SL_STRATEGY_SUB_TYPES = new Set([
  'profit_plan',
  'loss_plan',
  'tpsl'
])

function formatDecimalCell(value: string | null | undefined) {
  if (value === null || value === undefined || value === '')
    return '--'

  return $b(value).toPrice()
}

export function isTpslOrder(row: Pick<TradeOrderItem, 'strategySubType' | 'strategyType' | 'orderSource'>) {
  return TP_SL_STRATEGY_SUB_TYPES.has(row.strategySubType ?? '')
    || row.strategyType === 'TPSL'
    || row.orderSource === 'TPSL'
}

function renderTradeOrderSide(row: TradeOrderItem) {
  const isBuy = row.side === 1
  const className = isBuy ? 'color-state-success-500' : 'color-state-error-500'

  if (row.tradeType === 1) {
    const label = isBuy ? $t('mock.buy') : $t('mock.sell')
    return <span class={className}>{label}</span>
  }

  // tradeSide: open, side: 1 = 买， 开多
  // tradeSide: open, side: 2 = 卖， 开孔
  // tradeSide: close, side: 2 = 卖， 平多
  // tradeSide: close, side: 1 = 买， 平空

  const label = row.tradeSide === 'close'
    ? (isBuy ? $t('user.tradeDialogCloseShort') : $t('user.tradeDialogCloseLong'))
    : (isBuy ? $t('user.tradeDialogOpenLong') : $t('user.tradeDialogOpenShort'))

  return <span class={className}>{label}</span>
}

function renderTradeOrderType(orderType: TradeOrderType) {
  return orderType === 1 ? $t('mock.limitOrder') : $t('mock.marketOrder')
}

function renderTradeOrderPrice(row: TradeOrderItem) {
  if (!row.price)
    return '--'

  return formatDecimalCell(row.price)
}

function renderTradeOrderSymbol(row: TradeOrderItem) {
  return (
    <div class="flex items-center gap-4px min-w-0">
      <span class="whitespace-nowrap">{row.symbol}</span>
      {isTpslOrder(row) && (
        <Tag class="shrink-0">
          {$t('mock.tpsl')}
        </Tag>
      )}
    </div>
  )
}

function renderFilledAndAvg(row: TradeOrderItem) {
  const filled = formatDecimalCell(row.filledSize)
  const avg = row.avgPrice ? formatDecimalCell(row.avgPrice) : '--'
  return (
    <span>
      {filled}
      {' / '}
      {avg}
    </span>
  )
}

function renderTradeOrderFee(row: TradeOrderItem) {
  if (!row.fee)
    return '--'

  const feeText = formatDecimalCell(row.fee)
  return row.feeCurrency ? `${feeText} ${row.feeCurrency}` : feeText
}

function renderTradeOrderStrategyType(row: TradeOrderItem) {
  const strategyLabel = {
    TPSL: $t('user.tradeApiStrategyTpsl'),
    TRIGGER: $t('user.tradeApiStrategyTrigger'),
    TRAILING: $t('user.tradeApiStrategyTrailing')
  }[row.strategyType ?? ''] ?? $t('user.tradeApiStrategyNormal')

  return `${strategyLabel} / ${renderTradeOrderType(row.orderType)}`
}

function renderTradeOrderSizeFilled(row: TradeOrderItem) {
  if (row.tpslMode === 'FULL')
    return $t('user.tradeApiOrderFullCloseable')

  return `${formatDecimalCell(row.size)} / ${formatDecimalCell(row.filledSize)}`
}

function renderTradeOrderPriceAvg(row: TradeOrderItem) {
  return `${formatDecimalCell(row.price)} / ${formatDecimalCell(row.avgPrice)}`
}

function renderTradeOrderTpslTriggerPrice(row: TradeOrderItem) {
  return `${formatDecimalCell(row.takeProfitPrice)} / ${formatDecimalCell(row.stopLossPrice)}`
}

function resolveCurrentTradeOrderStatusDesc(row: TradeOrderItem) {
  if (row.status !== TradeOrderStatus.SUBMITTED)
    return resolveTradeOrderStatusDesc(row.status)

  return isTpslOrder(row)
    ? $t('user.tradeOrderStatusWaitingExecution')
    : $t('user.tradeOrderStatusPendingFill')
}

function renderCurrentTradeOrderSide(row: TradeOrderItem) {
  if (row.tradeType === 1)
    return renderTradeOrderSide(row)

  const isBuy = row.side === 1
  const className = isBuy ? 'color-state-success-500' : 'color-state-error-500'
  const directionLabel = row.tradeSide === 'close'
    ? (isBuy ? $t('user.tradeDialogCloseShort') : $t('user.tradeDialogCloseLong'))
    : (isBuy ? $t('user.tradeDialogOpenLong') : $t('user.tradeDialogOpenShort'))
  const marginModeLabel = row.marginMode === 'crossed'
    ? $t('user.tradeDialogMarginCross')
    : $t('user.tradeDialogMarginIsolated')

  return <span class={className}>{`${directionLabel} / ${marginModeLabel}`}</span>
}

function renderTradeOrderPriceTradeValue(row: TradeOrderItem) {
  return `${formatDecimalCell(row.price)} / ${formatDecimalCell(row.tradeValue)}`
}

export function buildTradeOrderColumns(): Column[] {
  return [
    {
      title: $t('mock.pair'),
      dataIndex: 'symbol',
      align: 'left',
      fixed: 'left',
      render: row => renderTradeOrderSymbol(row)
    },
    {
      title: $t('common.date'),
      dataIndex: 'createTime',
      align: 'left',
      render: (row, column, cellValue, index) =>
        renderLongDate(row, column, Number(cellValue ?? row.createTime), index)
    },
    {
      title: $t('mock.side'),
      dataIndex: 'side',
      align: 'left',
      render: row => renderTradeOrderSide(row)
    },
    {
      title: $t('user.tradeApiOrderType'),
      dataIndex: 'orderType',
      align: 'left',
      render: row => renderTradeOrderType(row.orderType)
    },
    {
      title: $t('mock.price'),
      dataIndex: 'price',
      align: 'right',
      render: row => renderTradeOrderPrice(row)
    },
    {
      title: $t('mock.amount'),
      dataIndex: 'size',
      align: 'right',
      render: (row, column, cellValue) => formatDecimalCell(cellValue)
    },
    {
      title: $t('mock.total'),
      dataIndex: 'tradeValue',
      align: 'right',
      render: (row, column, cellValue) => formatDecimalCell(cellValue)
    },
    {
      title: $t('user.tradeApiOrderFilledAvg'),
      dataIndex: 'filledSize',
      align: 'right',
      render: row => renderFilledAndAvg(row)
    },
    {
      title: $t('user.tradeApiOrderTpslFilledPrice'),
      dataIndex: 'tpslFilledPrice',
      align: 'right',
      render: row => {
        const { takeProfitPrice, stopLossPrice } = row
        const takeProfitPriceText = takeProfitPrice ? $b(takeProfitPrice).toPrice() : '--'
        const stopLossPriceText = stopLossPrice ? $b(stopLossPrice).toPrice() : '--'
        return `${takeProfitPriceText} / ${stopLossPriceText}`
      }
    },
    {
      title: $t('user.tradeApiOrderTradeValue'),
      dataIndex: 'tpslTradeValue',
      align: 'right',
      render: row => {
        const { takeProfitPrice, stopLossPrice, size } = row
        const takeProfitValueText = takeProfitPrice ? $b(takeProfitPrice).times(size).toPrice() : '--'
        const stopLossValueText = stopLossPrice ? $b(stopLossPrice).times(size).toPrice() : '--'
        return `${takeProfitValueText} / ${stopLossValueText}`
      }
    },
    {
      title: $t('user.tradeApiOrderFee'),
      dataIndex: 'fee',
      align: 'right',
      fixed: 'right',
      render: row => renderTradeOrderFee(row)
    }
  ]
}

export function buildTradeOrderHistoryColumns(): Column[] {
  return [
    {
      title: $t('common.date'),
      dataIndex: 'createTime',
      align: 'left',
      fixed: 'left',
      render: (row, column, cellValue, index) =>
        renderLongDate(row, column, Number(cellValue ?? row.createTime), index)
    },
    {
      title: $t('mock.side'),
      dataIndex: 'side',
      align: 'right',
      render: row => renderTradeOrderSide(row)
    },
    {
      title: $t('user.tradeApiOrderContractCoin'),
      dataIndex: 'symbol',
      align: 'right',
      render: row => `${row.symbol} / ${row.baseCoin ?? '--'}`
    },
    {
      title: $t('user.tradeApiOrderStrategyType'),
      dataIndex: 'strategyType',
      align: 'right',
      render: row => renderTradeOrderStrategyType(row)
    },
    {
      title: $t('user.tradeApiOrderSizeFilled'),
      dataIndex: 'size',
      align: 'right',
      render: row => renderTradeOrderSizeFilled(row)
    },
    {
      title: $t('user.tradeApiOrderPriceAvg'),
      dataIndex: 'price',
      align: 'right',
      render: row => renderTradeOrderPriceAvg(row)
    },
    {
      title: $t('user.tradeApiOrderTpslFilledPrice'),
      dataIndex: 'takeProfitPrice',
      align: 'right',
      render: row => renderTradeOrderTpslTriggerPrice(row)
    },
    {
      title: $t('user.tradeApiOrderFee'),
      dataIndex: 'fee',
      align: 'right',
      render: row => renderTradeOrderFee(row)
    },
    {
      title: $t('common.status'),
      dataIndex: 'status',
      align: 'right',
      fixed: 'right',
      render: row => resolveTradeOrderStatusDesc(row.status)
    }
  ]
}

export function buildCurrentTradeOrderColumns(): Column[] {
  return [
    {
      title: $t('common.date'),
      dataIndex: 'createTime',
      align: 'left',
      fixed: 'left',
      render: (row, column, cellValue, index) =>
        renderLongDate(row, column, Number(cellValue ?? row.createTime), index)
    },
    {
      title: $t('mock.side'),
      dataIndex: 'side',
      align: 'right',
      render: row => renderCurrentTradeOrderSide(row)
    },
    {
      title: $t('user.tradeApiOrderContractCoin'),
      dataIndex: 'symbol',
      align: 'right',
      render: row => `${row.symbol} / ${row.baseCoin ?? '--'}`
    },
    {
      title: $t('user.tradeApiOrderStrategyType'),
      dataIndex: 'strategyType',
      align: 'right',
      render: row => renderTradeOrderStrategyType(row)
    },
    {
      title: $t('user.tradeApiOrderSizeFilled'),
      dataIndex: 'size',
      align: 'right',
      render: row => renderTradeOrderSizeFilled(row)
    },
    {
      title: $t('user.tradeApiOrderPriceTradeValue'),
      dataIndex: 'price',
      align: 'right',
      render: row => renderTradeOrderPriceTradeValue(row)
    },
    {
      title: $t('user.tradeApiOrderTpslFilledPrice'),
      dataIndex: 'takeProfitPrice',
      align: 'right',
      render: row => renderTradeOrderTpslTriggerPrice(row)
    },
    {
      title: $t('common.status'),
      dataIndex: 'status',
      align: 'right',
      render: row => resolveCurrentTradeOrderStatusDesc(row)
    },
    {
      title: $t('user.tradeApiOrderFilledAvg'),
      dataIndex: 'filledSize',
      align: 'right',
      render: row => renderFilledAndAvg(row)
    }
  ]
}
