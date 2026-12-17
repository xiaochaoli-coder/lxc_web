<script setup lang="ts">
import type { Column } from '@/components/Table'
import { api_getFundsMovementHistoryPage } from '@valulu/api/chance'
import { usePagination } from 'alova/client'
import Table from '@/components/Table'
import TokenSelect from '@/components/TokenSelect'
import { $t } from '@/utils'
import { trackAlovaHook } from '@/utils/analytics/alovaTrack'
import {
  renderGainPercentChange,
  renderLongDate,
  renderLossPercentChange,
  renderPrice,
  renderSymbol
} from '@/utils/tableColumnRender.tsx'
import AlertExpand from '@/views/AIGEMs/components/AlertExpand.vue'

const queryParams = reactive({
  tradeType: 0,
  keyword: void 0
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
      ...queryParams,
      tradeType: queryParams.tradeType || void 0
    }),
  {
    initialData: {
      total: 0,
      data: []
    },
    initialPageSize: 20,
    data: (response: any) => response.list
  }
).onSuccess(trackAlovaHook)

watch(queryParams, reload, {
  deep: true
})

const columns = computed<Array<Column>>(() => [
  // {
  //   dataIndex: 'favor',
  //   render: renderMark,
  //   fixed: 'left'
  // },
  {
    type: 'index',
    title: '#',
    render: (data, column, value, index) => index + 1,
    fixed: 'left'
  },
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
  // {
  //   title: $t('common.latestAlertTime'),
  //   tip: $t('common.latestAlertTimeTip'),
  //   dataIndex: 'endTime',
  //   align: 'right',
  //   sort: true,
  //   render: renderShortDate
  // },
  {
    title: $t('common.initialAlertTime'),
    tip: $t('common.initialAlertTimeTip'),
    dataIndex: 'beginTime',
    align: 'right',
    sort: true,
    render: renderLongDate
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
    name: 'Token',
    query: {
      keyword: rowData.keyword
    }
  })
}

const tokenSelectQueryParams = {
  isBinance: true
}
</script>

<template>
  <div class="long-inflow-alert-log">
    <div class="mt-16px flex flex-items-center flex-justify-between gap-32px">
      <div />
      <TokenSelect v-model="queryParams.keyword" :query-params="tokenSelectQueryParams" style="max-width: 320px;" />
    </div>
    <Table
      v-model:page="page"
      v-model:page-size="pageSize"
      v-model:sorter="sorter"
      class="mt-16px"
      :data
      :columns
      :total
      :loading
      data-key="id"
      @row-click="onRowClick"
      @reload="reload"
    >
      <template #expand="{ rowData }">
        <AlertExpand :data="rowData" history />
      </template>
    </Table>
  </div>
</template>

<style scoped lang="less">

</style>
