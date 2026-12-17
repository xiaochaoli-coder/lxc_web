import type { Column } from '@/components/Table'
import {
  renderNumber,
  renderNumberChange,
  renderPercentTimes100Change,
  renderPrice
} from '@/utils/tableColumnRender'

export function useFMCapRatioColumns() {
  const columns = computed<Array<Column>>(() => [
    {
      title: `${$t('common.token')}/${$t('common.MC')}`,
      dataIndex: 'marketCap',
      fixed: 'left',
      sort: true,
      slot: 'symbol',
      canHide: true
    },
    {
      title: `${$t('common.maxNetInflow')}($)`,
      dataIndex: 'maxTradeInflow',
      align: 'right',
      sort: true,
      render: renderNumberChange
    },
    {
      title: $t('common.ratioValue'),
      dataIndex: 'percentValue',
      align: 'right',
      sort: true,
      render: renderPercentTimes100Change
    },
    {
      title: `${$t('common.marketCap')}($)`,
      dataIndex: 'marketCap',
      align: 'right',
      sort: true,
      render: renderNumber
    },
    {
      title: `${$t('common.price')}($)`,
      dataIndex: 'coinPrice',
      align: 'right',
      render: renderPrice
    },
    {
      title: '交易',
      slot: 'trade',
      fixed: 'right',
      width: '80rpx',
      align: 'right'
    }
  ])

  return {
    columns
  }
}
