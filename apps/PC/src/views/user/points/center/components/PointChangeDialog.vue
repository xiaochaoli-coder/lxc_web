<script setup lang="tsx">
import type { Column } from '@/components/Table/index'
import { api_pointAccountFlowPage } from '@valulu/api/point'
import { usePagination } from 'alova/client'
import Table from '@/components/Table/index'
import { $t } from '@/utils'
import { renderLongDate } from '@/utils/tableColumnRender.tsx'

/** 与 `/vs-point/account/flow-page` 列表项一致，见 `积分系统前端对接文档` 2.3 */
interface PointAccountFlowItem {
  id: number
  type: number
  flowTime: string
  amount: number
  balanceAfter: number
  taskKey: string | null
  remark: string
  createTime: string
  expireTime: string | null
}

const visible = ref(false)

// 4. usePagination
const { loading, data, page, pageSize, total, reload } = usePagination(
  (page, pageSize) => api_pointAccountFlowPage({ page, pageSize }),
  {
    initialData: {
      total: 0,
      data: [] as PointAccountFlowItem[]
    },
    initialPageSize: 10,
    data: (response: any) => (response?.list as PointAccountFlowItem[] | undefined) || []
  }
)

// 5. watch
watch(visible, value => {
  if (!value) return
  page.value = 1
  void reload()
})

// 6. 表头 columns
const columns = computed<Array<Column>>(() => [
  {
    title: $t('points.changeColTime'),
    dataIndex: 'createTime',
    render: renderLongDate
  },
  {
    title: $t('points.changeColType'),
    dataIndex: 'remark',
    minWidth: 200
  },
  {
    title: $t('points.changeColAmount'),
    dataIndex: 'amount',
    align: 'right',
    render: (data, column, value, index) => {
      switch ($b(value).comparedTo(0)) {
        case 1:
          return <span class="color-state-success-500">{`+${value}`}</span>
        case -1:
          return <span class="color-state-error-500">{value}</span>
        default:
          return <span class="color-text-500">{value}</span>
      }
    }
  },
  {
    title: $t('points.changeColBalance'),
    dataIndex: 'balanceAfter',
    align: 'right'
  },
  {
    title: $t('points.changeColExpire'),
    dataIndex: 'expireTime',
    align: 'right',
    render: renderLongDate
  }
])

// 7. 其他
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
    :header="$t('points.changeRecordTitle')"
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
        class="point-change-table"
        :data
        :columns
        :total
        :loading
        data-key="id"
        :water-mark="false"
        @reload="reload"
      />
    </div>
  </t-dialog>
</template>

<style scoped lang="less">

</style>
