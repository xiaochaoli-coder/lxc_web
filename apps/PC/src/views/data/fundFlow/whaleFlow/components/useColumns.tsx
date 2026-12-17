import type { Column } from '@/components/Table'
import { CapitalFlow } from '@valulu/enums'
import { $b } from '@/utils'
import {
  renderMark,
  renderNumber,
  renderNumberChange,
  renderPercentChange,
  renderPercentTimes100Change,
  renderPrice,
  renderSymbol
} from '@/utils/tableColumnRender'

export function useColumns(type: CapitalFlow) {
  const columns = computed<Array<Column>>(() => [
    {
      dataIndex: 'favor',
      render: renderMark,
      fixed: 'left'
    },
    {
      type: 'index',
      title: '#',
      render: (data, column, value, index) => index + 1,
      fixed: 'left'
    },
    {
      title: $t('common.token'),
      dataIndex: 'symbol',
      render: renderSymbol,
      fixed: 'left'
    },
    {
      title: `${$t('common.netInflow')}($)`,
      dataIndex: 'tradeInflow',
      align: 'right',
      sort: true,
      render: renderNumberChange
    },
    {
      title: $t('common.netInflowChange'),
      tip: $t('common.netInflowChangeTip'),
      dataIndex: 'tradeInflowChange',
      align: 'right',
      render: renderPercentTimes100Change
    },
    {
      title: `${$t('common.volume')}($)`,
      dataIndex: 'tradeAmount',
      align: 'right',
      sort: true,
      render: renderNumber
    },
    {
      title: $t('common.volChange'),
      tip: $t('common.volChangeTip'),
      dataIndex: 'tradeAmountChange',
      align: 'right',
      render: renderPercentChange
    },
    {
      title: `${$t('common.inflow')}($)`,
      dataIndex: 'tradeIn',
      align: 'right',
      sort: true,
      render: renderNumber
    },
    {
      title: `${$t('common.outflow')}($)`,
      dataIndex: 'tradeOut',
      align: 'right',
      sort: true,
      render: renderNumber
    },
    {
      title: `${$t('common.marketCap')}($)`,
      dataIndex: 'marketCap',
      align: 'right',
      render: renderNumber
    },
    {
      title: `${$t('common.price')}($)`,
      dataIndex: 'price',
      align: 'right',
      render: renderPrice
    },
    {
      title: `${$t('common.priceChange')}(24${$t('time.H')}%)`,
      dataIndex: 'percentChange24h',
      align: 'right',
      render: renderPercentChange
    },

    ...(type === CapitalFlow.FUTURES_AGGREGATION
      ? [
          {
            title: $t('common.fundingRate'),
            dataIndex: 'fundingRate',
            align: 'right',
            render: (data, column, value, index) => value ? `${$b(value).toPrice()}%` : '--'
          } as Column
        ]
      : [])
  ])

  return {
    columns
  }
}
