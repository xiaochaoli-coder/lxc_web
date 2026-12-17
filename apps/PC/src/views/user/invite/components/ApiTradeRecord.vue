<script setup lang="ts">
import type { Column } from '@/components/Table'
import { api_getRebateRecordsPage } from '@valulu/api/commission'
import { usePagination } from 'alova/client'
import dayjs from 'dayjs'
import RenderPrice from '@/components/TableColumnRender/RenderPrice.vue'
import { $b } from '@/utils'
import { INVITE_TYPE_TO_REBATE_TYPE } from '../types'

const { loading, data, page, pageSize, total } = usePagination(
  (page, pageSize) =>
    api_getRebateRecordsPage({
      page,
      pageSize,
      type: INVITE_TYPE_TO_REBATE_TYPE.apiTrade
    }),
  {
    initialData: {
      total: 0,
      data: []
    },
    initialPageSize: 10,
    data: (response: any) => response.list
  }
)

function formatSettleDate(value?: string | null) {
  if (!value) return '--'
  return dayjs(value).format('YYYY-MM-DD')
}

function formatCreateTime(value?: string | number | Date) {
  if (!value) return '--'
  return dayjs(value).format('YYYY-MM-DD HH:mm:ss')
}

const columns = computed<Column[]>(() => [
  {
    type: 'index',
    title: $t('user.serialNumber'),
    render: (_row, _column, _value, index) => index + 1
  },
  {
    title: $t('user.settlementDate'),
    dataIndex: 'settleDate',
    render: (_row, _column, value) => formatSettleDate(value)
  },
  {
    title: $t('user.tradeAmount'),
    dataIndex: 'tradeAmount',
    render: (_row, _column, value) => {
      if (value === null || value === undefined || value === '') return '--'
      return `$${$b(value).toFormatKMB()}`
    }
  },
  {
    title: $t('user.rebateAmount'),
    dataIndex: 'amount',
    render: (_row, _column, value) => {
      if (!Number(value) && value !== 0) return '--'
      return h(RenderPrice, { price: value || 0, validNumber: 2 })
    }
  },
  {
    title: $t('user.token'),
    dataIndex: 'token',
    render: (_row, _column, value) => value || 'USDT'
  },
  {
    title: $t('user.rebateTime'),
    dataIndex: 'createTime',
    render: (_row, _column, value) => formatCreateTime(value)
  }
])
</script>

<template>
  <div class="flex flex-col gap-32px px-20px">
    <div class="text-body-1b color-text-950">
      {{ $t('user.tradeRebateRecord') }}
    </div>
    <v-table
      v-model:page="page"
      v-model:page-size="pageSize"
      :data="data"
      :columns="columns"
      :total="total"
      :loading="loading"
      size="small"
      data-key="createTime"
      stripe
    />
  </div>
</template>
