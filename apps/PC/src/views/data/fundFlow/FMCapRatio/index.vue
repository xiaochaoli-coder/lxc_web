<script setup lang="ts">
import type { TdSelectProps } from 'tdesign-vue-next'
import type { Column } from '@/components/Table'
import type { Time } from '@/components/TimeSelect'
import { api_getMaxInflowMarketCap } from '@valulu/api/trade'
import { CapitalFlow } from '@valulu/enums'
import { guideFMCapRatio } from '@valulu/guide'
import { usePagination } from 'alova/client'
import dayjs from 'dayjs'
import timezone from 'dayjs/plugin/timezone'
import utc from 'dayjs/plugin/utc'
import Header from '@/components/Header'
import Page from '@/components/Page'
import Table from '@/components/Table'
import Tabs from '@/components/Tabs'
import TimeSelect from '@/components/TimeSelect/index.vue'
import TokenSelect from '@/components/TokenSelect'
import UpdateTime from '@/components/UpdateTime'
import { $t } from '@/utils'
import { trackAlovaHook } from '@/utils/analytics/alovaTrack'
import {
  renderMark,
  renderNumber,
  renderNumberChange,
  renderPercentTimes100Change,
  renderPrice,
  renderSymbol
} from '@/utils/tableColumnRender.tsx'

const options = computed(() => [
  {
    label: $t('common.spot'),
    value: CapitalFlow.SPOT_AGGREGATION
  },
  {
    label: $t('common.futures'),
    value: CapitalFlow.FUTURES_AGGREGATION
  },
  {
    label: `${$t('route.Spot')} + ${$t('route.Futures')}`,
    value: CapitalFlow.SPOT_FUTURES_AGGREGATION
  }
])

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
  tradeType: CapitalFlow
  timeParticle: number
  keyword?: string
  minPercent?: number
  maxPercent?: number
}>({
  tradeType: CapitalFlow.SPOT_AGGREGATION,
  timeParticle: timeOptions[0].value,
  keyword: void 0,
  minPercent: void 0,
  maxPercent: void 0
})

const sorter = ref({
  column: 'percentValue',
  asc: false
})

const updateTimeRef = useTemplateRef<InstanceType<typeof UpdateTime>>('updateTime')

const { loading, data, page, pageSize, pageCount, total, send, reload } = usePagination(
  (page, pageSize) =>
    api_getMaxInflowMarketCap({
      page,
      pageSize,
      order: [sorter.value],
      ...queryParams
    }),
  {
    initialData: {
      total: 0,
      data: []
    },
    initialPageSize: 20,
    data: (response: any) => response.list,
    middleware: async (context, next) => {
      next()
      updateTimeRef.value?.refresh()
    }
  }
).onSuccess(trackAlovaHook)

watch(queryParams, reload, {
  deep: true
})

const columns = computed<Array<Column>>(() => [
  {
    dataIndex: 'favor',
    render: renderMark,
    fixed: 'left'
  },
  {
    type: 'index',
    title: '#',
    render: (data, column, value, index) => index + 1,
    fixed: 'left'
  },
  {
    title: $t('common.token'),
    dataIndex: 'symbol',
    render: renderSymbol,
    fixed: 'left'
  },
  {
    title: `${$t('common.maxNetInflow')}($)`,
    dataIndex: 'maxTradeInflow',
    align: 'right',
    sort: true,
    render: renderNumberChange
  },
  {
    title: `${$t('common.marketCap')}($)`,
    dataIndex: 'marketCap',
    align: 'right',
    sort: true,
    render: renderNumber
  },
  {
    title: $t('common.ratioValue'),
    dataIndex: 'percentValue',
    align: 'right',
    sort: true,
    render: renderPercentTimes100Change
  },
  {
    title: `${$t('common.price')}($)`,
    dataIndex: 'coinPrice',
    align: 'right',
    render: renderPrice
  }
])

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

const onRatioChange: TdSelectProps['onChange'] = value => {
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

dayjs.extend(utc)
dayjs.extend(timezone)

async function refreshFn() {
  try {
    const now = dayjs().tz('Asia/Shanghai')
    const targetTime = now.startOf('day').add(1, 'hour')
    return (now.isAfter(targetTime) ? targetTime : targetTime.subtract(1, 'day')).valueOf()
  } catch (err) {
    console.log(err)
    throw err
  }
}

const router = useRouter()

function onRowClick(rowData: any) {
  router.push({
    name: 'Token',
    query: {
      keyword: rowData.keyword
    }
  })
}

const tokenSelectQueryParams = computed(() => {
  const result: Record<string, any> = { isBinance: true }
  if (queryParams.tradeType !== CapitalFlow.SPOT_FUTURES_AGGREGATION) {
    result.hasBinanceType = true
    result.tradeType = queryParams.tradeType
  }
  return result
})
</script>

<template>
  <Page max-width="100%">
    <Header :guide="guideFMCapRatio" />
    <Tabs v-model="queryParams.tradeType" class="mt-16px" :options="options" />
    <div class="mt-16px flex flex-items-center flex-justify-between gap-32px">
      <div class="flex-1 flex flex-items-center gap-16px">
        <t-select style="width: 140px; flex-shrink: 0;" clearable :placeholder="$t('common.select')" @change="onRatioChange">
          <t-option
            v-for="item in ratioOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </t-select>
        <TimeSelect v-model="queryParams.timeParticle" :options="timeOptions" />
      </div>
      <div class="flex-shrink-0 flex flex-items-center gap-16px">
        <TokenSelect v-model="queryParams.keyword" :query-params="tokenSelectQueryParams" style="width: 200px;" />
        <UpdateTime
          ref="updateTime"
          :refresh-fn="refreshFn"
          :track-api="api_getMaxInflowMarketCap"
          auto
          @reload="reload"
        />
      </div>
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
      data-key="keyword"
      @row-click="onRowClick"
      @reload="reload"
    />
  </Page>
</template>

<style scoped lang="less">

</style>
