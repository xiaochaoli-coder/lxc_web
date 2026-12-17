<script setup lang="tsx">
import type { Column } from '@/components/Table'
import { api_getTokenFlowList } from '@valulu/api/openApp'
import { api_valueClawCreditFlowPage } from '@valulu/api/valueClaw'
import { usePagination } from 'alova/client'
import Table from '@/components/Table'
import { renderLongDate, renderPrice } from '@/utils/tableColumnRender.tsx'

const props = defineProps<{
  devType?: 'openApi' | 'valueClaw'
}>()
const visible = ref<boolean>(false)
const bucketId = ref<string>('')

type TokenDetailListMethod = ReturnType<typeof api_valueClawCreditFlowPage>

function getTokenDetailListMethod(page: number, pageSize: number): TokenDetailListMethod {
  if (props.devType === 'openApi') {
    return api_getTokenFlowList({
      page,
      pageSize,
      bucketId: bucketId.value,
      order: [{
        column: 'flowTime',
        asc: false
      }]
    }) as unknown as TokenDetailListMethod
  }
  return api_valueClawCreditFlowPage({
    page,
    pageSize,
    bucketId: bucketId.value as any
  })
}

// 模拟明细数据，后续对接分页接口
const { loading, data, page, pageSize, pageCount, total, send, reload } = usePagination(
  (page, pageSize) =>
    getTokenDetailListMethod(page, pageSize),
  {
    immediate: false,
    initialData: {
      total: 0,
      data: []
    },
    initialPageSize: 10,
    data: (response: any) => response.list
  }
)
function open(id: string) {
  visible.value = true
  bucketId.value = id
  reload()
}
const openApiFlowTypeMap: Record<string, number> = {
  ISSUE: 1,
  CONSUME: 2,
  EXPIRE: 3,
  RETURN: 4,
  ADJUST: 5
}
const valueClawFlowTypeMap: Record<string, number> = {
  GIVE: 1,
  CONSUME: 2,
  EXPIRE: 3,
  RETURN: 4,
  CHANGE: 5
}
const openApiFlowTypeToTextMap = computed(() => {
  return {
    [openApiFlowTypeMap.ISSUE]: $t('devPortal.issue'),
    [openApiFlowTypeMap.CONSUME]: $t('devPortal.consume'),
    [openApiFlowTypeMap.EXPIRE]: $t('devPortal.expire'),
    [openApiFlowTypeMap.RETURN]: $t('devPortal.return'),
    [openApiFlowTypeMap.ADJUST]: $t('devPortal.adjust')
  }
})
const valueClawFlowTypeToTextMap = computed(() => {
  return {
    [valueClawFlowTypeMap.GIVE]: $t('valueClawCredit.give'),
    [valueClawFlowTypeMap.CONSUME]: $t('valueClawCredit.consume'),
    [valueClawFlowTypeMap.EXPIRE]: $t('valueClawCredit.expire'),
    [valueClawFlowTypeMap.RETURN]: $t('valueClawCredit.return'),
    [valueClawFlowTypeMap.CHANGE]: $t('valueClawCredit.change')
  }
})

const flowTypeToTextMap = computed(() => {
  if (props.devType === 'openApi') {
    return openApiFlowTypeToTextMap.value
  }
  return valueClawFlowTypeToTextMap.value
})

const businessTypeMap: Record<string, number> = {
  BUY_CREDIT: 1,
  CONSUME: 2,
  BUY_VIP: 3,
  BUCKET_EXPIRE: 5,
  ADMIN_GRANT: 6,
  VIP_CARD: 8,
  OLD_VIP: 9,
  ADMIN_RECYCLE: 10,
  ACTIVITY_REWARD: 11
}
const businessTypeToTextMap = computed(() => {
  return {
    [businessTypeMap.BUY_CREDIT]: $t('valueClawCredit.buyCredit'),
    [businessTypeMap.CONSUME]: $t('valueClawCredit.consume'),
    [businessTypeMap.BUY_VIP]: $t('valueClawCredit.buyVip'),
    [businessTypeMap.BUCKET_EXPIRE]: $t('valueClawCredit.bucketExpire'),
    [businessTypeMap.ADMIN_GRANT]: $t('valueClawCredit.adminGrant'),
    [businessTypeMap.VIP_CARD]: $t('valueClawCredit.vipCard'),
    [businessTypeMap.OLD_VIP]: $t('valueClawCredit.oldVip'),
    [businessTypeMap.ADMIN_RECYCLE]: $t('valueClawCredit.adminRecycle'),
    [businessTypeMap.ACTIVITY_REWARD]: $t('valueClawCredit.activityReward')
  }
})

function renderFlowType(row: any) {
  return <span class="text-body-3 color-text-950">{ flowTypeToTextMap.value[row.flowType] }</span>
}
function renderBusinessType(row: any) {
  return <span class="text-body-3 color-text-950">{ businessTypeToTextMap.value[row.businessType] }</span>
}
function renderAmount(row: any) {
  const amount = Number(row.amount)
  if (Number.isNaN(amount)) return '--'
  if (amount > 0) {
    return <span class="text-body-3 color-state-success-500">{ `+${amount}` }</span>
  } else {
    return <span class="text-body-3 color-state-error-500">{ `${amount}` }</span>
  }
}

const columns = computed<Column[]>(() => [
  {
    title: $t('devPortal.flowTime'),
    dataIndex: 'flowTime',
    align: 'left',
    render: renderLongDate
  },
  {
    title: $t('devPortal.flowType'),
    dataIndex: 'flowType',
    align: 'left',
    render: renderFlowType
  },
  {
    title: $t('valueClawCredit.businessType'),
    dataIndex: 'businessType',
    align: 'left',
    render: renderBusinessType
  },
  {
    title: $t('devPortal.amount'),
    dataIndex: 'amount',
    align: 'left',
    render: renderAmount
  },
  {
    title: $t('devPortal.balanceAfter'),
    dataIndex: 'balanceAfter',
    align: 'left',
    render: renderPrice
  }
])

defineExpose({
  open
})
</script>

<template>
  <t-dialog v-model:visible="visible" :header="$t('devPortal.tokenFlow')" width="800px" :footer="false">
    <Table
      v-model:page="page"
      v-model:page-size="pageSize"
      :data
      :columns
      :total
      :loading
      :pagination-props="{ showPageSize: false }"
      data-key="id"
      size="small"
    />
  </t-dialog>
</template>

<style scoped lang="less">
</style>
