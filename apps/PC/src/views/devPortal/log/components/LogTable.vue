<script setup lang="ts">
import type { SelectProps } from 'tdesign-vue-next'
import type { Column } from '@/components/Table'
import { api_list } from '@valulu/api/openApp'
import { api_page } from '@valulu/api/openCallLog'
import { usePagination, useRequest } from 'alova/client'
import dayjs from 'dayjs'
import Table from '@/components/Table'
import { useUserStore } from '@/stores/user.ts'
import { $t } from '@/utils'
import { renderLongDate } from '@/utils/tableColumnRender.tsx'

const queryParams = reactive<{
  callTime?: number
  requestId?: string
  appId?: number
}>({
  callTime: dayjs().startOf('day').valueOf(),
  requestId: void 0,
  appId: void 0
})

const sorter = ref({
  column: 'callTime',
  asc: false
})

const userStore = useUserStore()

const { loading, data, page, pageSize, pageCount, total, send, reload } = usePagination(
  (page, pageSize) =>
    api_page({
      page,
      pageSize,
      order: [sorter.value],
      ...Object.fromEntries(
        Object.entries(queryParams).filter(([, v]) => v !== '')
      )
    }),
  {
    initialData: {
      total: 0,
      data: []
    },
    initialPageSize: 10,
    data: (response: any) => response.list,
    middleware: (context, next) => {
      if (!userStore.isLogin) return
      next()
    }
  }
)

watch(queryParams, reload, {
  deep: true
})

const columns = computed<Array<Column>>(() => [
  {
    title: $t('devPortal.logRequestId'),
    dataIndex: 'requestId',
    align: 'left'
  },
  {
    title: $t('devPortal.logProject'),
    dataIndex: 'appName',
    align: 'left'
  },
  {
    title: $t('common.status'),
    dataIndex: 'callResult',
    align: 'left'
  },
  // {
  //   title: $t('devPortal.logApiName'),
  //   dataIndex: 'interfaceName',
  //   align: 'left'
  // },
  {
    title: $t('devPortal.logTerminal'),
    dataIndex: 'path',
    align: 'left'
  },
  {
    title: $t('devPortal.logTimestamp'),
    dataIndex: 'callTime',
    align: 'left',
    render: renderLongDate
  }
])

const options = ref<SelectProps['options']>([])

useRequest(api_list, {
  initialData: () => [],
  middleware: (context, next) => {
    if (!userStore.isLogin) return
    next()
  }
}).onSuccess(res => {
  options.value = res.data.map(v => ({
    label: v.name,
    value: v.id
  }))
})

function download() {
  // TODO: 实现表格数据导出
}

defineExpose<{ refresh: () => void, download: () => void }>({
  refresh: reload,
  download
})
</script>

<template>
  <div class="log-table">
    <div class="flex flex-items-center gap-12px">
      <t-date-picker
        v-model="queryParams.callTime"
        style="width: 132px; flex-shrink: 0;"
        :placeholder="$t('devPortal.logPlaceholderTime')"
        format="YYYY/MM/DD"
        value-type="time-stamp"
      />
      <t-input
        v-model="queryParams.requestId"
        style="flex: 1;"
        :placeholder="$t('devPortal.logRequestId')"
        clearable
      />
      <t-select
        v-model="queryParams.appId"
        style="flex: 1;"
        :placeholder="$t('devPortal.logProject')"
        :options="options"
        clearable
      />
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
      data-key="requestId"
      @reload="reload"
    />
  </div>
</template>

<style scoped lang="less">
.log-table {
}
</style>
