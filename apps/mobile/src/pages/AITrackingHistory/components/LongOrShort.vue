<script setup lang="tsx">
import type { Column } from '@/components/Table'
import { api_getChanceCoinHistoryPage } from '@valulu/api/chance'
import { usePagination } from 'alova/client'
import { Table } from '@/components/Table'
import { $t } from '@/utils'
import { trackAlovaHook } from '@/utils/analytics'
import {
  renderDate,
  renderGainPercentChange,
  renderLossPercentChange,
  renderPrice,
  renderSymbol
} from '@/utils/tableColumnRender'
import { RiskExpand } from './Expand'

interface Props {
  type: 1 | 2
}

const props = defineProps<Props>()

const sorter = ref({
  column: (function () {
    switch (props.type) {
      case 1:
        return 'gains'
      case 2:
        return 'decline'
    }
  }()),
  asc: false
})

const {
  loading,
  data,
  page,
  pageSize,
  pageCount,
  total,
  send,
  reload
} = usePagination((page, pageSize) => api_getChanceCoinHistoryPage({
  page,
  pageSize,
  order: [sorter.value],
  type: props.type
}), {
  initialData: {
    total: 0,
    data: []
  },
  data: (response: any) => response.list
}).onSuccess(res => {
  trackAlovaHook(res, '/AITrackingHistory')
})

const columns = computed<Array<Column>>(() => [
  {
    title: $t('common.token'),
    slot: 'symbol',
    render: renderSymbol,
    fixed: 'left'
  },
  {
    title: $t('common.markTime'),
    tip: props.type === 1 ? $t('common.markTimeTip1') : $t('common.markTimeTip3'),
    dataIndex: 'beginTime',
    align: 'right',
    sort: true,
    render: renderDate
  },
  {
    title: $t('AIGEMs.AIEndTime'),
    dataIndex: 'endTime',
    align: 'right',
    sort: true,
    render: renderDate
  },
  {
    title: `${$t('AIGEMs.AIMarkPrice')}($)`,
    dataIndex: 'beginPrice',
    align: 'right',
    render: renderPrice
  },
  props.type === 1
    ? {
        title: $t('common.maxGain'),
        dataIndex: 'gains',
        align: 'right',
        sort: true,
        render: renderGainPercentChange
      }
    : {
        title: $t('common.maxLoss'),
        dataIndex: 'decline',
        align: 'right',
        sort: true,
        render: renderLossPercentChange
      },
  props.type === 1
    ? {
        title: $t('common.drawdown'),
        dataIndex: 'decline',
        align: 'right',
        sort: true,
        render: renderLossPercentChange
      }
    : {
        title: $t('common.drawdown'),
        dataIndex: 'gains',
        align: 'right',
        sort: true,
        render: renderGainPercentChange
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
</script>

<template>
  <view class="long-or-short">
    <Table
      v-model:page="page"
      v-model:page-size="pageSize"
      v-model:sorter="sorter"
      :data
      :columns
      :total
      :loading
      data-key="id"
      expand-height="660"
      padding-bottom="var(--tabbar-height)"
      @row-click="onRowClick"
      @reload="reload"
    >
      <template #expand="{ rowData }">
        <RiskExpand :data="rowData" history />
      </template>
    </Table>
  </view>
</template>

<style scoped lang="less">
.long-or-short {
  height: 100%;
  padding: 0 32rpx 32rpx;

  .table {
    height: 100%;
  }

  :deep(.base-table) {
    .base-table_head_tr_th,
    .base-table_body_tr_td {
      padding: 24rpx 8rpx;
    }

    .expand_content {
      background: var(--v-bg-50);
    }
  }
}
</style>
