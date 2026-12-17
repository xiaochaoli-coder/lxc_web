<script setup lang="tsx">
import type { Column } from '@/components/Table'
import { api_getFundsMovementHistoryPage } from '@valulu/api/chance'
import { usePagination } from 'alova/client'
import SvgIcon from '@/components/SvgIcon/index'
import { Table } from '@/components/Table'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'
import { trackAlovaHook } from '@/utils/analytics'
import {
  renderGainPercentChange,
  renderLossPercentChange,
  renderPrice,
  renderShortDate,
  renderSymbol
} from '@/utils/tableColumnRender'
import { AlertExpand } from './Expand'

const queryParams = reactive({
  tradeType: 0
})

const pickerColumns = [
  { label: $t('common.all'), value: 0 },
  { label: $t('common.spot'), value: 1 },
  { label: $t('common.futures'), value: 2 }
]

const pickerLabel = computed(() => {
  const { label } = pickerColumns.find(v => v.value === queryParams.tradeType) || {}
  return label
})

const sorter = ref({
  column: 'gains',
  asc: false
})

const { loading, data, page, pageSize, pageCount, total, send, reload } = usePagination(
  (page, pageSize) =>
    api_getFundsMovementHistoryPage({
      page,
      pageSize,
      order: [sorter.value],
      tradeType: queryParams.tradeType || void 0
    }),
  {
    initialData: {
      total: 0,
      data: []
    },
    data: (response: any) => response.list
  }
).onSuccess(res => {
  trackAlovaHook(res, '/AITrackingHistory')
})

const tableRef = useTemplateRef<InstanceType<typeof Table>>('table')

watch(
  () => queryParams.tradeType,
  () => {
    tableRef.value?.reload()
  }
)

const columns = computed<Array<Column>>(() => [
  {
    title: $t('common.token'),
    slot: 'symbol',
    render: renderSymbol,
    fixed: 'left'
  },
  {
    title: $t('common.type'),
    dataIndex: 'tradeType',
    align: 'right',
    render: (data, column, value, index) => {
      if (value === 1) return $t('common.spot')
      else if (value === 2) return $t('common.futures')
      else return value
    }
  },
  {
    title: $t('common.maxGain'),
    dataIndex: 'gains',
    align: 'right',
    sort: true,
    render: renderGainPercentChange
  },
  {
    title: $t('common.maxLoss'),
    dataIndex: 'decline',
    align: 'right',
    sort: true,
    render: renderLossPercentChange
  },
  {
    title: $t('common.latestAlertTime'),
    tip: $t('common.latestAlertTimeTip'),
    dataIndex: 'endTime',
    align: 'right',
    sort: true,
    render: renderShortDate
  },
  {
    title: $t('common.initialAlertTime'),
    tip: $t('common.initialAlertTimeTip'),
    dataIndex: 'beginTime',
    align: 'right',
    sort: true,
    render: renderShortDate
  },
  {
    title: `${$t('common.markPrice')}($)`,
    dataIndex: 'beginPrice',
    align: 'right',
    render: renderPrice
  },
  {
    title: $t('common.intradayAlertFrequency'),
    dataIndex: 'number24h',
    align: 'right',
    sort: true
  },
  {
    title: $t('common.multiDayAlertFrequency'),
    dataIndex: 'numberNot24h',
    align: 'right',
    sort: true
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

const appStore = useAppStore()
</script>

<template>
  <view class="long-inflow-alert">
    <v-select-popup v-model="queryParams.tradeType" :options="pickerColumns">
      <template #activator="{ props: activatorProps }">
        <view class="mt-32rpx picker" v-bind="activatorProps">
          <view class="color-text-950 text-caption-1b">
            {{ pickerLabel }}
          </view>
          <SvgIcon icon="TaillessLineArrowDown1" size="40" :fixed-color="false" :color="appStore.semanticColor.icon['300']" />
        </view>
      </template>
    </v-select-popup>
    <Table
      ref="table"
      v-model:page="page"
      v-model:page-size="pageSize"
      v-model:sorter="sorter"
      class="mt-32rpx"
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
        <AlertExpand :data="rowData" history />
      </template>
    </Table>
  </view>
</template>

<style scoped lang="less">
.long-inflow-alert {
  height: 100%;
  padding: 0 32rpx 32rpx;
  display: flex;
  flex-direction: column;

  .picker {
    height: 72rpx;
    padding: 0 24rpx;
    border: 2rpx solid var(--v-border-200);
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .table {
    flex: 1;
    overflow: hidden;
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
