import type { Column } from '@/components/Table'
import type { Time } from '@/components/TimeSelectPopup'
import { CapitalFlow } from '@valulu/enums'
import { useAppStore } from '@/stores/app'
import { $b, $t, formatTime, parseI18nString } from '@/utils'
import {
  renderNumber,
  renderNumberChange,
  renderPercentChange,
  renderPercentTimes100Change,
  renderPrice,
  renderSymbol
} from '@/utils/tableColumnRender'

export function useColumns(type: CapitalFlow) {
  const whaleFlowTableColumns = computed<Array<Column>>(() => [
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
      title: `${$t('common.priceChange')}(24${$t('time.H')})`,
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

  function createTimeColumn(time: Time): Column {
    return {
      title: formatTime(time),
      dataIndex: time,
      align: 'right',
      sort: true,
      render: renderNumberChange
    }
  }

  const appStore = useAppStore()

  const categoriesColumns = computed<Array<Column>>(() => [
    {
      title: $t('common.classify'),
      dataIndex: 'tags',
      render: (data, column, value, index) => parseI18nString(value),
      fixed: 'left'
    },
    createTimeColumn('m5'),
    createTimeColumn('m15'),
    createTimeColumn('m30'),
    createTimeColumn('H1'),
    createTimeColumn('H2'),
    createTimeColumn('H4'),
    createTimeColumn('H12'),
    createTimeColumn('H24'),
    createTimeColumn('D3'),
    createTimeColumn('D7'),
    createTimeColumn('D15'),
    createTimeColumn('D30')
  ])

  const FMCapRatioColumns = computed<Array<Column>>(() => [
    {
      title: $t('common.token'),
      dataIndex: 'symbol',
      render: renderSymbol,
      fixed: 'left'
    },
    {
      title: `${$t('common.maxNetInflow')}($)`,
      dataIndex: 'maxTradeInflow',
      align: 'right',
      sort: true,
      render: renderNumberChange
    },
    {
      title: `${$t('common.marketCap')}($)`,
      dataIndex: 'marketCap',
      align: 'right',
      sort: true,
      render: renderNumber
    },
    {
      title: $t('common.ratioValue'),
      dataIndex: 'percentValue',
      align: 'right',
      sort: true,
      render: renderPercentTimes100Change
    },
    {
      title: `${$t('common.price')}($)`,
      dataIndex: 'coinPrice',
      align: 'right',
      render: renderPrice
    }
  ])

  return {
    whaleFlowTableColumns,
    categoriesColumns,
    FMCapRatioColumns
  }
}
