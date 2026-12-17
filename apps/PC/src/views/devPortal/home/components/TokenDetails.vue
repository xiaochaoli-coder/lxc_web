<script setup lang="tsx">
import type { Column } from '@/components/Table'
import { api_getTokenDetailList } from '@valulu/api/openApp'
import { api_valueClawCreditBucketPage } from '@valulu/api/valueClaw'
import { usePagination } from 'alova/client'
import Table from '@/components/Table'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user.ts'
import { renderLongDate, renderPrice } from '@/utils/tableColumnRender.tsx'
import TokenFlow from './TokenFlow.vue'

const props = defineProps<{
  devType?: 'openApi' | 'valueClaw'
}>()
const appStore = useAppStore()

const typeFilter = ref('')
const tokenFlowRef = useTemplateRef<InstanceType<typeof TokenFlow>>('tokenFlowRef')
const openApiSourceTypeMap: Record<string, number> = {
  buy_order: 1,
  buy_vip: 2,
  old_vip: 3,
  first_add_app: 4,
  admin_grant: 5,
  vip_benefit: 6
}
const valueClawSourceTypeMap: Record<string, number> = {
  buy_order: 1,
  buy_vip: 2,
  admin_grant: 4,
  vip_card: 6,
  old_vip: 7,
  activity_reward: 8
}
const openApiTypeOptions = computed(() => [
  { label: $t('devPortal.allTypes'), value: '' },
  { label: $t('devPortal.buyOrder'), value: openApiSourceTypeMap.buy_order },
  { label: $t('devPortal.buyVip'), value: openApiSourceTypeMap.buy_vip },
  { label: $t('devPortal.oldVip'), value: openApiSourceTypeMap.old_vip },
  { label: $t('devPortal.firstAddApp'), value: openApiSourceTypeMap.first_add_app },
  { label: $t('devPortal.adminGrant'), value: openApiSourceTypeMap.admin_grant },
  { label: $t('valueClawCredit.vipCard'), value: openApiSourceTypeMap.vip_benefit }
])
const openApiSourceTypeToTextMap = computed(() => {
  return {
    [openApiSourceTypeMap.buy_order]: $t('devPortal.buyOrder'),
    [openApiSourceTypeMap.buy_vip]: $t('devPortal.buyVip'),
    [openApiSourceTypeMap.old_vip]: $t('devPortal.oldVip'),
    [openApiSourceTypeMap.first_add_app]: $t('devPortal.firstAddApp'),
    [openApiSourceTypeMap.admin_grant]: $t('devPortal.adminGrant'),
    [openApiSourceTypeMap.vip_benefit]: $t('valueClawCredit.vipCard')
  }
})
const valueClawTypeOptions = computed(() => [
  { label: $t('valueClawCredit.allTypes'), value: '' },
  { label: $t('valueClawCredit.buyOrder'), value: valueClawSourceTypeMap.buy_order },
  { label: $t('valueClawCredit.buyVip'), value: valueClawSourceTypeMap.buy_vip },
  { label: $t('valueClawCredit.adminGrant'), value: valueClawSourceTypeMap.admin_grant },
  { label: $t('valueClawCredit.vipCard'), value: valueClawSourceTypeMap.vip_card },
  { label: $t('valueClawCredit.oldVip'), value: valueClawSourceTypeMap.old_vip },
  { label: $t('valueClawCredit.activityReward'), value: valueClawSourceTypeMap.activity_reward }
])
const valueClawSourceTypeToTextMap = computed(() => {
  return {
    [valueClawSourceTypeMap.buy_order]: $t('valueClawCredit.buyOrder'),
    [valueClawSourceTypeMap.buy_vip]: $t('valueClawCredit.buyVip'),
    [valueClawSourceTypeMap.admin_grant]: $t('valueClawCredit.adminGrant'),
    [valueClawSourceTypeMap.vip_card]: $t('valueClawCredit.vipCard'),
    [valueClawSourceTypeMap.old_vip]: $t('valueClawCredit.oldVip'),
    [valueClawSourceTypeMap.activity_reward]: $t('valueClawCredit.activityReward')
  }
})

const typeOptions = computed(() => {
  if (props.devType === 'openApi') {
    return openApiTypeOptions.value
  }
  return valueClawTypeOptions.value
})
const sourceTypeToTextMap = computed(() => {
  if (props.devType === 'openApi') {
    return openApiSourceTypeToTextMap.value
  }
  return valueClawSourceTypeToTextMap.value
})
const sorter = ref({
  column: 'createTime',
  asc: true
})

const userStore = useUserStore()

type TokenDetailListMethod = ReturnType<typeof api_valueClawCreditBucketPage>

function getTokenDetailListMethod(page: number, pageSize: number): TokenDetailListMethod {
  if (props.devType === 'openApi') {
    return api_getTokenDetailList({
      page,
      pageSize,
      order: [sorter.value],
      sourceType: typeFilter.value
    }) as unknown as TokenDetailListMethod
  }
  return api_valueClawCreditBucketPage({
    page,
    pageSize,
    sourceType: typeFilter.value as any,
    order: [sorter.value]
  })
}

const { loading, data, page, pageSize, pageCount, total, send, reload } = usePagination(
  getTokenDetailListMethod,
  {
    initialData: {
      total: 0,
      data: []
    },
    initialPageSize: 10,
    data: response => response.list,
    middleware: (context, next) => {
      if (!userStore.isLogin) return
      next()
    }
  }
)
function renderAmount(row: any) {
  const amount = Number(row.totalAmount)
  if (Number.isNaN(amount)) return '--'
  if (amount > 0) {
    return <span class="text-body-3 color-state-success-500">{ `+${amount}` }</span>
  } else {
    return <span class="text-body-3 color-state-error-500">{ `${amount}` }</span>
  }
}
const columns = computed<Column[]>(() => {
  const columns: Column[] = [
    {
      title: $t('devPortal.buyTime'),
      dataIndex: 'createTime',
      align: 'left',
      sort: true,
      render: renderLongDate
    },
    {
      title: $t('devPortal.totalAmount'),
      dataIndex: 'totalAmount',
      align: 'left',
      render: renderAmount
    },
    {
      title: $t('devPortal.sourceType'),
      dataIndex: 'sourceType',
      align: 'left',
      render: (row: any) => sourceTypeToTextMap.value[row.sourceType]
    },
    {
      title: $t('devPortal.remainingAmount'),
      dataIndex: 'remainingAmount',
      align: 'right',
      render: renderPrice
    },
    {
      title: $t('devPortal.flow'),
      dataIndex: 'flow',
      slot: 'flow',
      align: 'right'
    }
  ]
  if (props.devType === 'openApi') {
    columns.push({
      title: $t('devPortal.expireTime'),
      dataIndex: 'expireTime',
      align: 'right',
      sort: true,
      render: renderLongDate
    })
  }
  return columns
})

function onSortChange(sorterConfig: any) {
  sorter.value = sorterConfig
  reload()
}
function onCheckFlowDetail(rowData: any) {
  tokenFlowRef.value?.open(rowData.id)
}
watch(() => props.devType, () => {
  reload()
})
watch(typeFilter, () => {
  reload()
})
</script>

<template>
  <v-card class="token-details" font="text-body-3b" :title="$t('devPortal.tokenDetails')">
    <template #action>
      <div class="flex items-center justify-end gap-12px">
        <t-select
          v-model="typeFilter"
          :options="typeOptions"
          style="width: 120px"
          size="small"
        />
      </div>
    </template>
    <Table
      v-model:page="page"
      v-model:page-size="pageSize"
      :data
      :columns
      :total
      :loading
      data-key="id"
      size="small"
      @sort="onSortChange"
    >
      <template #body.flow="{ rowData }">
        <t-link theme="primary" hover="color" @click="onCheckFlowDetail(rowData)">
          {{ $t('devPortal.checkFlowDetail') }}
        </t-link>
      </template>
    </Table>
    <TokenFlow ref="tokenFlowRef" :dev-type="devType" />
  </v-card>
</template>

<style scoped lang="less">
.token-details {
  //margin-top: 24px;
}
</style>
