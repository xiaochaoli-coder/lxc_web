<script setup lang="tsx">
import type { MallOrderVo } from '@valulu/api/mall'
import type { Column } from '@/components/Table/index'
import { api_mallOrdersPage, MallProductDisplayUnit } from '@valulu/api/mall'
import { usePagination } from 'alova/client'
import Table from '@/components/Table/index'
import { $t, parseI18nString } from '@/utils'
import { renderLongDate } from '@/utils/tableColumnRender.tsx'
import { formatExchangeDurationLabel, getMemberTypeLabel } from './shopUtils'

const visible = ref(false)

const { loading, data, page, pageSize, total, reload } = usePagination(
  (page, pageSize) => api_mallOrdersPage({ page, pageSize }),
  {
    initialData: {
      total: 0,
      data: [] as MallOrderVo[]
    },
    initialPageSize: 10,
    data: (response: { list?: MallOrderVo[] } | null | undefined) => response?.list ?? [],
    immediate: false
  }
)

watch(visible, value => {
  if (!value) return
  page.value = 1
  void reload()
})

const columns = computed<Array<Column>>(() => [
  {
    title: $t('points.exchangeColMemberType'),
    dataIndex: 'memberType',
    render: (_, __, value) => <span>{getMemberTypeLabel(value)}</span>
  },
  {
    title: $t('points.exchangeColProductName'),
    dataIndex: 'productName',
    render: (data, column, value, index) => parseI18nString(value)
  },
  {
    title: $t('points.exchangeColDuration'),
    dataIndex: 'hours',
    render: (rowData: MallOrderVo) => (
      <span>
        {formatExchangeDurationLabel(
          Number(rowData.hours) || 0,
          rowData.displayUnit ?? MallProductDisplayUnit.HOUR
        )}
      </span>
    )
  },
  {
    title: $t('points.exchangeColPoints'),
    dataIndex: 'actualPoints',
    render: (_, __, value) => {
      const points = Number(value) || 0
      if (!points) return <span class="color-text-500">0</span>

      const display = $b(points).gt(0) ? `-${points}` : String(points)
      return <span class="color-state-error-500">{display}</span>
    }
  },
  {
    title: $t('points.exchangeColExchangeTime'),
    dataIndex: 'createTime',
    render: renderLongDate
  },
  {
    title: $t('points.exchangeColExpiredTime'),
    dataIndex: 'newExpiredTime',
    render: renderLongDate
  }
])

function open() {
  visible.value = true
}

function close() {
  visible.value = false
}

defineExpose({
  open,
  close,
  reload
})
</script>

<template>
  <t-dialog
    v-model:visible="visible"
    :header="$t('points.exchangeRecordTitle')"
    width="1100"
    :footer="false"
    :close-on-overlay-click="true"
    destroy-on-close
    v-bind="$attrs"
  >
    <div class="pt-8px">
      <Table
        v-model:page="page"
        v-model:page-size="pageSize"
        :data
        :columns
        :total
        :loading
        data-key="orderNo"
        :water-mark="false"
        @reload="reload"
      />
    </div>
  </t-dialog>
</template>
