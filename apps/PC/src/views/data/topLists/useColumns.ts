import type { Column } from '@/components/Table'
import { renderMark, renderNumber, renderPercentChange, renderPrice, renderSymbol } from '@/utils/tableColumnRender.tsx'

export function useColumns() {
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
      title: `${$t('common.price')}($)`,
      dataIndex: 'price',
      align: 'right',
      render: renderPrice
    },
    {
      title: $t('common.marketCap'),
      dataIndex: 'marketCap',
      align: 'right',
      sort: true,
      render: renderNumber
    },
    {
      title: `24${$t('time.H')}${$t('common.VOLUSDT')}`,
      tip: $t('common.VOLUSDTTip'),
      dataIndex: 'volume24h',
      align: 'right',
      render: renderNumber
    },
    {
      title: `${$t('common.priceChange')}(1${$t('time.H')}%)`,
      dataIndex: 'percentChange1h',
      align: 'right',
      sort: true,
      render: renderPercentChange
    },
    {
      title: `${$t('common.priceChange')}(24${$t('time.H')}%)`,
      dataIndex: 'percentChange24h',
      align: 'right',
      sort: true,
      render: renderPercentChange
    },
    {
      title: `${$t('common.priceChange')}(7${$t('time.D')}%)`,
      dataIndex: 'percentChange7d',
      align: 'right',
      sort: true,
      render: renderPercentChange
    },
    {
      title: `${$t('common.priceChange')}(30${$t('time.D')}%)`,
      dataIndex: 'percentChange30d',
      align: 'right',
      sort: true,
      render: renderPercentChange
    },
    {
      title: `${$t('common.priceChange')}(60${$t('time.D')}%)`,
      dataIndex: 'percentChange60d',
      align: 'right',
      sort: true,
      render: renderPercentChange
    },
    {
      title: `${$t('common.priceChange')}(90${$t('time.D')}%)`,
      dataIndex: 'percentChange90d',
      align: 'right',
      sort: true,
      render: renderPercentChange
    }
  ])

  return {
    columns
  }
}
