import type { FuturesFillByTokenItem, SpotFillByTokenItem, TradeType } from '@valulu/api/tradeOrder'
import type { Column } from '@/components/Table'
import { $b } from '@/utils'
import { renderLongDate } from '@/utils/tableColumnRender'
import {
  getFillSymbolCoinTitle,
  getFuturesFillDirectionClassName,
  getFuturesFillDirectionLabel,
  getFuturesFillLiquidityLabel
} from './futuresFillDirection'

type FillByTokenItem = FuturesFillByTokenItem | SpotFillByTokenItem

function formatFee(row: FillByTokenItem) {
  if (!row.fee)
    return '--'

  const feeText = $b(row.fee).abs().toFormat()
  return row.feeCurrency ? `${feeText} ${row.feeCurrency}` : feeText
}

export function buildContractFillsColumns(tradeType: TradeType = 2): Column[] {
  return [
    {
      title: $t('token.contractFillTime'),
      dataIndex: 'time',
      align: 'left',
      width: 160,
      render: (row, column, cellValue, index) =>
        renderLongDate(row, column, Number(cellValue ?? row.time), index)
    },
    {
      title: $t('token.contractFillDirection'),
      dataIndex: 'direction',
      align: 'left',
      width: 88,
      render: row => (
        <span class={getFuturesFillDirectionClassName(row.direction)}>
          {getFuturesFillDirectionLabel(row.direction)}
        </span>
      )
    },
    {
      title: getFillSymbolCoinTitle(tradeType),
      dataIndex: 'symbol',
      align: 'left',
      minWidth: 140,
      render: row => (
        <span class="text-body-3 color-text-950">
          {row.symbol}
          {' | '}
          {row.coin || '--'}
        </span>
      )
    },
    {
      title: $t('token.contractFillSize'),
      dataIndex: 'size',
      align: 'right',
      minWidth: 100,
      render: (row, column, cellValue) => (
        <span class="text-body-3 color-text-950">
          {cellValue || row.size ? $b(cellValue ?? row.size).toFormat() : '--'}
        </span>
      )
    },
    {
      title: $t('token.contractFillPrice'),
      dataIndex: 'price',
      align: 'right',
      minWidth: 100,
      render: (row, column, cellValue) => (
        <span class="text-body-3 color-text-950">
          {cellValue || row.price ? $b(cellValue ?? row.price).toPrice() : '--'}
        </span>
      )
    },
    {
      title: $t('token.contractFillLiquidity'),
      dataIndex: 'liquidity',
      align: 'left',
      width: 100,
      render: row => (
        <span class="text-body-3 color-text-950">{getFuturesFillLiquidityLabel(row.liquidity)}</span>
      )
    },
    {
      title: $t('token.contractFillFee'),
      dataIndex: 'fee',
      align: 'right',
      minWidth: 120,
      render: row => (
        <span class="text-body-3 color-text-950">{formatFee(row)}</span>
      )
    }
  ]
}
