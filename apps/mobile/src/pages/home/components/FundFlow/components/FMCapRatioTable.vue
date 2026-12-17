<script setup lang="ts">
import type { Time } from '@/components/TimeSelectPopup'
import { api_getMaxInflowMarketCap } from '@valulu/api/trade'
import { CapitalFlow } from '@valulu/enums'
import { usePagination } from 'alova/client'
import SelectPopup from '@/components/SelectPopup'
import Table from '@/components/Table'
import TimeSelectPopup from '@/components/TimeSelectPopup/index.vue'
import TokenPopup from '@/components/TokenPopup'
import { trackAlovaHook } from '@/utils/analytics'
import { useColumns } from './useColumns'

interface Props {
  type: CapitalFlow
}

const props = defineProps<Props>()

const timeOptions: Array<{
  time: Time
  value: number
}> = [
  {
    time: 'D90',
    value: 90
  },
  {
    time: 'D180',
    value: 180
  }
]

const queryParams = reactive<{
  timeParticle: number
  keyword?: string
  minPercent?: number
  maxPercent?: number
}>({
  timeParticle: timeOptions[0].value,
  keyword: void 0,
  minPercent: void 0,
  maxPercent: void 0
})

const sorter = ref({
  column: 'percentValue',
  asc: false
})

const { loading, data, page, pageSize, pageCount, total, send, reload } = usePagination(
  (page, pageSize) =>
    api_getMaxInflowMarketCap({
      page,
      pageSize,
      order: [sorter.value],
      tradeType: props.type,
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
  trackAlovaHook(res, '/FundFlow/FMCapRatio')
})

const tableRef = useTemplateRef<InstanceType<typeof Table>>('table')

function onReload() {
  tableRef.value?.reload()
}

watch(queryParams, onReload, {
  deep: true
})

const { FMCapRatioColumns: columns } = useColumns(props.type)

const router = useRouter()

function onRowClick(rowData: any) {
  router.push({
    path: '/pages/token/index',
    query: {
      keyword: rowData.keyword
    }
  })
}

interface Option {
  label: string
  value: any
}

const ratioOptions = computed<Array<Option>>(() => [
  { label: '> 50%', value: JSON.stringify([0.5, Infinity]) },
  { label: `40% ${$t('common.to')} 50%`, value: JSON.stringify([0.4, 0.5]) },
  { label: `30% ${$t('common.to')} 40%`, value: JSON.stringify([0.3, 0.4]) },
  { label: `20% ${$t('common.to')} 30%`, value: JSON.stringify([0.2, 0.3]) },
  { label: `10% ${$t('common.to')} 20%`, value: JSON.stringify([0.1, 0.2]) },
  { label: `5% ${$t('common.to')} 10%`, value: JSON.stringify([0.05, 0.1]) },
  { label: `1% ${$t('common.to')} 5%`, value: JSON.stringify([0.01, 0.05]) },
  { label: `0% ${$t('common.to')} 1%`, value: JSON.stringify([0, 0.01]) },
  { label: `-1% ${$t('common.to')} 0%`, value: JSON.stringify([-0.01, 0]) },
  { label: `-5% ${$t('common.to')} -1%`, value: JSON.stringify([-0.05, -0.01]) },
  { label: `-10% ${$t('common.to')} -5%`, value: JSON.stringify([-0.1, -0.05]) },
  { label: `-20% ${$t('common.to')} -10%`, value: JSON.stringify([-0.2, -0.1]) },
  { label: `-30% ${$t('common.to')} -20%`, value: JSON.stringify([-0.3, -0.2]) },
  { label: `-40% ${$t('common.to')} -30%`, value: JSON.stringify([-0.4, -0.3]) },
  { label: `-50% ${$t('common.to')} -40%`, value: JSON.stringify([-0.5, -0.4]) },
  { label: '< -50%', value: JSON.stringify([-Infinity, -0.5]) }
])

function onRatioChange(value: string) {
  if (!value) return onRatioClear()
  const [minPercent, maxPercent] = JSON.parse(value.toString()) as Array<number | null>
  Object.assign(queryParams, {
    minPercent: minPercent === null ? void 0 : minPercent,
    maxPercent: maxPercent === null ? void 0 : maxPercent
  })
}

function onRatioClear() {
  Object.assign(queryParams, {
    minPercent: void 0,
    maxPercent: void 0
  })
}

const tokenSelectQueryParams = computed(() => {
  const result: Record<string, any> = { isBinance: true }
  if (props.type !== CapitalFlow.SPOT_FUTURES_AGGREGATION) {
    result.hasBinanceType = true
    result.tradeType = props.type
  }
  return result
})
</script>

<template>
  <view class="FM-cap-radio-table">
    <view class="flex flex-items-center gap-32rpx">
      <view class="flex-1">
        <TimeSelectPopup v-model="queryParams.timeParticle" class="w-full" :options="timeOptions" />
      </view>
      <view class="flex-1">
        <TokenPopup v-model="queryParams.keyword" :query-params="tokenSelectQueryParams" />
      </view>
    </view>
    <SelectPopup
      class="mt-32rpx w-full"
      :options="ratioOptions"
      clearable
      @change="onRatioChange"
    />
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
.FM-cap-radio-table {
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 32rpx 32rpx 0;

  .table {
    height: 100%;
  }
}
</style>
