<script lang="tsx" setup>
import type { Column } from '@/components/Table'
import { api_getCustomTreadCoinPage } from '@valulu/api/trade'
import { usePagination } from 'alova/client'
import { Table } from '@/components/Table'
import { useComponentLifecycle } from '@/hooks/useLifecycle'
import { useAnalyticsPageTrackingStore } from '@/stores/analyticsPageTracking'
import { $t, formateShortDate } from '@/utils'
import { trackAlovaHook } from '@/utils/analytics'
import {
  renderGainPercentChange,
  renderLossPercentChange,
  renderNumber,
  renderPercent,
  renderPrice,
  renderSymbol
} from '@/utils/tableColumnRender'
import { WatchlistExpand } from './components/Expand'

const sorter = ref({
  column: 'marketCap',
  asc: false
})

const { loading, data, page, pageSize, pageCount, total, send, reload } = usePagination(
  (page, pageSize) =>
    api_getCustomTreadCoinPage({
      page,
      pageSize,
      order: [sorter.value],
      isCustom: true,
      marketCap: true,
      circulationRate: true
    }),
  {
    initialData: {
      total: 0,
      data: []
    },
    data: (response: any) => response.list
  }
).onSuccess(res => {
  trackAlovaHook(res, '/AIGEMs/Watchlist')
})

const columns = computed<Array<Column>>(() => [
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
    title: $t('common.maxGain'),
    dataIndex: 'gains',
    align: 'right',
    sort: true,
    render: renderGainPercentChange
  },
  {
    title: $t('common.drawdown'),
    dataIndex: 'decline',
    align: 'right',
    sort: true,
    render: renderLossPercentChange
  },
  {
    title: `${$t('common.markPrice')}($)`,
    dataIndex: 'oldPrice',
    align: 'right',
    render: renderPrice
  },
  {
    title: $t('common.markTime'),
    dataIndex: 'date',
    align: 'right',
    render: (data, column, value, index) => formateShortDate(value)
  },
  {
    title: $t('common.marketCap'),
    dataIndex: 'marketCap',
    align: 'right',
    sort: true,
    render: renderNumber
  },
  {
    title: $t('common.circulationRate'),
    dataIndex: 'circulationRate',
    align: 'right',
    sort: true,
    render: renderPercent
  },
  {
    type: 'expand',
    fixed: 'right'
  }
])

const router = useRouter()

function onRowClick(rowData: any) {
  router.push({
    path: '/pages/token/index',
    query: {
      keyword: rowData.keyword
    }
  })
}

const { onShow } = useComponentLifecycle()
const analyticsPageTrackingStore = useAnalyticsPageTrackingStore()
onShow(() => {
  analyticsPageTrackingStore.routerTracker.track({
    urlPath: '/AIGEMs/Watchlist',
    title: 'Watchlist'
  })
})
</script>

<template>
  <view class="watch-list">
    <view class="table-wrapper">
      <Table
        v-model:page="page"
        v-model:page-size="pageSize"
        v-model:sorter="sorter"
        :columns
        :data
        :loading
        :total
        data-key="keyword"
        expand-height="660"
        padding-bottom="var(--tabbar-height)"
        @reload="reload"
        @row-click="onRowClick"
      >
        <template #expand="{ rowData }">
          <WatchlistExpand :data="rowData" />
        </template>
      </Table>
    </view>
  </view>
</template>

<style lang="less" scoped>
.watch-list {
  height: 100%;

  .table-wrapper {
    overflow: hidden;
    position: fixed;
    top: calc(128rpx + var(--status-bar-height));
    right: 0;
    bottom: var(--tabbar-height);
    left: 0;
    padding: 0 32rpx 32rpx;

    .table {
      height: 100%;
    }
  }
}
</style>
