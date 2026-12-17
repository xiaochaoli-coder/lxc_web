<script setup lang="tsx">
import type { Column } from '@/components/Table'
import { api_getChanceCoinHistoryPage } from '@valulu/api/chance'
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
} from '@/utils/tableColumnRender'
import RiskExpand from '@/views/AIGEMs/components/RiskExpand.vue'

interface Props {
  type: 1 | 2
}

const props = defineProps<Props>()

const queryParams = reactive({
  keyword: void 0
})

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
  type: props.type,
  ...queryParams
}), {
  initialData: {
    total: 0,
    data: []
  },
  initialPageSize: 20,
  data: (response: any) => response.list
}).onSuccess(trackAlovaHook)

watch(queryParams, reload, {
  deep: true
})

const columns: Array<Column> = [
  {
    type: 'index',
    title: '#',
    render: (data, column, value, index) => index + 1
  },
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
    render: renderLongDate,
    sort: true
  },
  {
    title: $t('AIGEMs.AIEndTime'),
    dataIndex: 'endTime',
    align: 'right',
    render: renderLongDate,
    sort: true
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
]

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
  <div class="long-or-short">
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
        <RiskExpand :data="rowData" history />
      </template>
    </Table>
  </div>
</template>

<style scoped lang="less">

</style>
