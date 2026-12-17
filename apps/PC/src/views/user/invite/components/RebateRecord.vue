<script setup lang="ts">
import type { Column } from '@/components/Table'
import { api_getCommissionPage } from '@valulu/api/commission'
import { usePagination } from 'alova/client'
import dayjs from 'dayjs'
import { renderPercent, renderPrice } from '@/utils/tableColumnRender.tsx'

const { loading, data, page, pageSize, total } = usePagination(
  (page, pageSize) =>
    api_getCommissionPage({
      page,
      pageSize,
      order: {
        column: 'createTime',
        asc: false
      }
    }),
  {
    initialData: {
      total: 0,
      data: []
    },
    data: (response: any) => response.list
  }
)

const columns = computed<Array<Column>>(() => [
  {
    type: 'index',
    title: '#',
    render: (data, column, value, index) => index + 1,
    fixed: 'left'
  },
  {
    title: $t('user.email'),
    dataIndex: 'email',
    fixed: 'left'
  },
  {
    title: $t('user.address'),
    dataIndex: 'address',
    fixed: 'left'
  },
  {
    title: $t('user.rebateTime'),
    dataIndex: 'createTime',
    align: 'left',
    render: (row, column, cellValue, index) => {
      return dayjs(new Date(cellValue)).format('YYYY-MM-DD HH:mm:ss')
    }
  },
  {
    title: $t('user.rebateAmount'),
    dataIndex: 'amount',
    fixed: 'left',
    render: renderPrice
  },
  {
    title: $t('user.rebateRatio'),
    dataIndex: 'rate',
    fixed: 'left',
    render: (row, column, cellValue, index) => {
      return renderPercent(row, column, cellValue * 100, index)
    }
  }
])
</script>

<template>
  <v-table v-model:page="page" v-model:page-size="pageSize" :data="data" :columns :total :loading size="small" data-key="inviteTime" stripe />
</template>

<style scoped lang="scss"></style>
