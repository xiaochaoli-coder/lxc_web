<script setup lang="ts">
import type { Column } from '@/components/Table'
import { api_pageList } from '@valulu/api/withdraw'
import { usePagination } from 'alova/client'
import Table from '@/components/Table'
import { $b, $t } from '@/utils'
import { renderLongDate } from '@/utils/tableColumnRender.tsx'

const {
  loading,
  data,
  page,
  pageSize,
  pageCount,
  total,
  send,
  reload
} = usePagination((page, pageSize) => api_pageList({
  page,
  pageSize,
  order: {
    column: 'applyTime',
    asc: false
  }
}), {
  initialData: {
    total: 0,
    data: []
  },
  data: (response: any) => response.list
})

const statusMap = new Map<number, () => string>()
statusMap.set(100, () => $t('user.processing'))
statusMap.set(200, () => $t('user.failure'))
statusMap.set(300, () => $t('user.success'))

const columns = computed<Array<Column>>(() => [
  {
    type: 'index',
    title: '#',
    render: (data, column, value, index) => index + 1,
    fixed: 'left'
  },
  {
    title: $t('common.address'),
    dataIndex: 'toAddress',
    align: 'left'
  },
  {
    title: `${$t('user.withdrawAmount')}(USDT)`,
    dataIndex: 'totalAmount',
    align: 'right'
  },
  {
    title: `${$t('user.fee')}(USDT)`,
    dataIndex: 'fee',
    align: 'right'
  },
  {
    title: $t('user.withdrawDeductPoints'),
    align: 'right',
    dataIndex: 'deductPoints',
    render: (row, column, value) =>
      value != null && Number(value) > 0 ? String(value) : '—'
  },
  {
    title: `${$t('user.withdrawPointDeductAmount')}(USDT)`,
    align: 'right',
    dataIndex: 'pointDeductAmount',
    render: (row, column, value) =>
      value != null && Number(value) > 0 ? $b(value).toPrice() : '—'
  },
  {
    title: `${$t('user.arrivalAmount')}(USDT)`,
    dataIndex: 'amount',
    align: 'right'
  },
  {
    title: $t('common.time'),
    dataIndex: 'applyTime',
    align: 'right',
    render: renderLongDate
  },
  {
    title: $t('common.status'),
    dataIndex: 'status',
    align: 'right',
    render: (data, column, value, index) => {
      const func = statusMap.get(value)!
      return func()
    }
  }
])

defineExpose({
  reload
})
</script>

<template>
  <v-card icon="Wallet" :title="$t('user.withdrawRecord')">
    <Table
      v-model:page="page"
      v-model:page-size="pageSize"
      class="mt-32px"
      :data
      :columns
      :total
      :loading
      data-key="applyCode"
      size="small"
    />
  </v-card>
</template>

<style scoped lang="scss"></style>
