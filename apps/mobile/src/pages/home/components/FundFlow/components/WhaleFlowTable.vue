<script setup lang="ts">
import type { CapitalFlow } from '@valulu/enums'
import type { Time } from '@/components/TimeSelectPopup'
import { api_getTimeTradePage } from '@valulu/api/trade'
import { usePagination } from 'alova/client'
import Table from '@/components/Table'
import TimeSelectPopup from '@/components/TimeSelectPopup'
import { trackAlovaHook } from '@/utils/analytics'
import { useColumns } from './useColumns'

interface Props {
  type: CapitalFlow
}

const props = defineProps<Props>()

const queryParams = reactive<{
  search?: string
  time: Time
}>({
  search: void 0,
  time: 'm5'
})

const sorter = ref({
  column: 'tradeInflow',
  asc: false
})

const filters = ref([])

const { loading, data, page, pageSize, pageCount, total, send, reload } = usePagination(
  (page, pageSize) => api_getTimeTradePage({
    page,
    pageSize,
    order: [sorter.value],
    filters: filters.value,
    type: props.type,
    ...queryParams
  }),
  {
    initialData: {
      total: 0,
      data: []
    },
    data: (response: any) => response.list
  }
).onSuccess(res => {
  trackAlovaHook(res, '/FundFlow/WhaleFlow')
})

const tableRef = useTemplateRef<InstanceType<typeof Table>>('table')

function onReload() {
  tableRef.value?.reload()
}

watch(queryParams, onReload, {
  deep: true
})

const { whaleFlowTableColumns: columns } = useColumns(props.type)

const router = useRouter()

function onRowClick(rowData: any) {
  router.push({
    path: '/pages/token/index',
    query: {
      keyword: rowData.keyword
    }
  })
}

const timeOptions: Array<Time> = ['m5', 'm15', 'm30', 'H1', 'H2', 'H4', 'H8', 'H12', 'H24', 'D3', 'D7', 'D15', 'D30']
</script>

<template>
  <view class="whale-flow-table">
    <TimeSelectPopup v-model="queryParams.time" :options="timeOptions" />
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
      data-key="keyword"
      padding-bottom="var(--tabbar-height)"
      @row-click="onRowClick"
      @reload="reload"
    />
  </view>
</template>

<style scoped lang="less">
.whale-flow-table {
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 32rpx 32rpx 0;

  .table {
    height: 100%;
  }
}
</style>
