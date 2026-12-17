<script setup lang="ts">
import { api_coinRank } from '@valulu/api/analysis'
import { usePagination } from 'alova/client'
import Table from '@/components/Table'
import { trackAlovaHook } from '@/utils/analytics/alovaTrack'
import { useColumns } from './useColumns.ts'

const sorter = ref({
  column: 'percentChange24h',
  asc: false
})

const { loading, data, page, pageSize, pageCount, total, send, reload } = usePagination(
  (page, pageSize) =>
    api_coinRank({
      page,
      pageSize,
      order: [
        sorter.value,
        { column: 'marketCap', asc: false }
      ],
      type: 1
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

const { columns } = useColumns()

const router = useRouter()

function onRowClick(rowData: any) {
  router.push({
    name: 'Token',
    query: {
      keyword: rowData.keyword
    }
  })
}
</script>

<template>
  <div class="top-gainers">
    <Table
      v-model:page="page"
      v-model:page-size="pageSize"
      v-model:sorter="sorter"
      class="mt-16px"
      :data
      :columns
      :total
      :loading
      data-key="keyword"
      @row-click="onRowClick"
      @reload="reload"
    />
  </div>
</template>

<style scoped lang="less">

</style>
