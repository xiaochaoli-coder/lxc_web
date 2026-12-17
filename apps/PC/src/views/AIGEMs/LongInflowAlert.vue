<script setup lang="tsx">
import type { Column } from '@/components/Table'
import { api_getFundsMovementPage, api_getFundsMovementUpdate } from '@valulu/api/chance'
import { AIGEMsType, CapitalFlow } from '@valulu/enums'
import { mockIcon } from '@valulu/mock'
import { usePagination } from 'alova/client'
import dayjs from 'dayjs'
import Share from '@/components/Share'
import { SvgIcon } from '@/components/SvgIcon'
import { HeadFilter, HeadSelect, Table } from '@/components/Table'
import { RenderPercentChange } from '@/components/TableColumnRender'
import TokenSelect from '@/components/TokenSelect'
import { FadeTransition } from '@/components/Transition'
import UpdateTime from '@/components/UpdateTime'
import { useAppStore } from '@/stores/app.ts'
import { $b, $t } from '@/utils'
import { trackAlovaHook } from '@/utils/analytics/alovaTrack'
import {
  adaptedQueryRender,
  renderGainPercentChange,
  renderLossPercentChange,
  renderMark,
  renderNumber,
  renderPrice,
  renderShortDate,
  renderSymbol
} from '@/utils/tableColumnRender.tsx'
import AlertExpand from './components/AlertExpand.vue'
import History from './components/History.vue'
import LongInflowShareFirstAlert from './components/LongInflowShareFirstAlert.vue'
import ShareContent from './components/ShareContent.vue'

const sorter = ref({
  column: 'endTime',
  asc: false
})

const filters = ref([])

const pushTime = ref(0)

const updateTimeRef = useTemplateRef<InstanceType<typeof UpdateTime>>('updateTime')

const queryParams = reactive<{
  keyword?: number
  tradeType?: number
}>({
  keyword: void 0,
  tradeType: void 0
})

const { loading, data, page, pageSize, pageCount, total, send, reload } = usePagination(
  (page, pageSize) =>
    api_getFundsMovementPage({
      page,
      pageSize,
      order: [sorter.value],
      filters: filters.value,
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
      pushTime.value = (await api_getFundsMovementUpdate()).pushTime
    }
  }
).onSuccess(trackAlovaHook)

watch([queryParams, filters], reload, {
  deep: true
})

const appStore = useAppStore()

function formatLongInflowShareBeginPrice(value: unknown) {
  if (!Number(value) && value !== 0) return '--'
  return `${$b(String(value)).toPrice()}$`
}

function formatLongInflowSharePercent(value: unknown) {
  if (!Number(value) && value !== 0) return '--'
  return `${$b(String(value)).abs().toFixed(2)}%`
}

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
    title: $t('common.initialAlertTime'),
    tip: $t('common.initialAlertTimeTip'),
    dataIndex: 'beginTime',
    align: 'right',
    sort: true,
    render: renderShortDate
  },
  {
    title: $t('common.latestAlertTime'),
    tip: $t('common.latestAlertTimeTip'),
    dataIndex: 'endTime',
    align: 'right',
    sort: true,
    render: renderShortDate
  },
  {
    title: `${$t('common.markPrice')}($)`,
    tip: $t('common.markPriceTip4'),
    dataIndex: 'beginPrice',
    align: 'right',
    render: renderPrice
  },
  {
    title: `${$t('common.price')}($)`,
    dataIndex: 'price',
    align: 'right',
    render: renderPrice
  },
  {
    title: $t('common.maxGain'),
    tip: $t('common.maxGainTip5'),
    dataIndex: 'gains',
    align: 'right',
    sort: true,
    render: renderGainPercentChange
  },
  {
    title: $t('common.maxLoss'),
    tip: $t('common.maxLossTip2'),
    dataIndex: 'decline',
    align: 'right',
    sort: true,
    render: renderLossPercentChange
  },
  {
    title: $t('common.bullishSentiment'),
    tip: $t('common.bullishSentimentTip'),
    dataIndex: 'bullishRatio',
    align: 'right',
    render: (data, column, value, index) => {
      if (!Number(value) && value !== 0) return '--'
      const result = value * 100
      const type = result >= 50 ? 'gain' : 'loss'
      return <RenderPercentChange percent={result} type={type} />
    }
  },
  {
    title: $t('common.type'),
    dataIndex: 'tradeType',
    align: 'right',
    slot: 'tradeType',
    render: (data, column, value, index) => {
      const formatValue = value === 1 ? $t('common.spot') : value === 2 ? $t('common.futures') : value
      return adaptedQueryRender()(data, column, formatValue, index)
    }
  },
  {
    title: $t('common.marketCap'),
    dataIndex: 'marketCap',
    align: 'right',
    sort: true,
    render: renderNumber
  },
  {
    title: $t('common.intradayAlertFrequency'),
    tip: $t('common.intradayAlertFrequencyTip'),
    dataIndex: 'number24h',
    align: 'right',
    sort: true,
    slot: 'IAF',
    render: adaptedQueryRender()
  },
  {
    title: $t('common.multiDayAlertFrequency'),
    tip: $t('common.multiDayAlertFrequencyTip'),
    dataIndex: 'numberNot24h',
    align: 'right',
    sort: true,
    slot: 'MAF',
    render: (data, column, value, index) => {
      return <span class="p-r-24px">{value}</span>
    }
  },
  {
    title: '',
    render: rowData => (
      <Share v-slots={{
        activator: ({ props: activatorProps }: { props: Record<string, unknown> }) => (
          <t-button
            style={{ padding: 0 }}
            shape="circle"
            variant="text"
            size="small"
            {...activatorProps}
          >
            <SvgIcon
              icon="ForwardEmail"
              size="16"
              color={appStore.semanticColor.icon['400']}
            />
          </t-button>
        ),
        default: () => (
          <ShareContent
            rowData={rowData}
            v-slots={{
              details: () => (
                <>
                  <div class="flex flex-justify-between gap-16px">
                    <span class="shrink-0 color-text-500">{ $t('common.markPrice') }</span>
                    <span class="text-right color-text-500">{formatLongInflowShareBeginPrice(rowData.beginPrice)}</span>
                  </div>
                  <div class="flex flex-justify-between gap-16px">
                    <span class="shrink-0 color-text-500">{ $t('common.maxGain') }</span>
                    <span class="text-right color-state-success-500">{formatLongInflowSharePercent(rowData.gains)}</span>
                  </div>
                  <div class="flex flex-justify-between gap-16px">
                    <span class="shrink-0 color-text-500">{ $t('common.initialAlertTime') }</span>
                    <span class="text-right color-text-500">
                      {rowData.beginTime ? dayjs(rowData.beginTime).format('YYYY/MM/DD HH:mm:ss') : '--'}
                    </span>
                  </div>
                  <t-divider style={{ margin: '8px 0' }} />
                  <LongInflowShareFirstAlert rowData={rowData} />
                </>
              )
            }}
          />
        )
      }}
      />
    ),
    align: 'center',
    fixed: 'right'
  },
  {
    type: 'expand',
    fixed: 'right'
  }
])

async function refreshFn() {
  try {
    return (await api_getFundsMovementUpdate()).updateTime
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

function rowClassName(row: any, index: number) {
  if (pushTime.value !== row.updateTime) return ''
  const diffInMinutes = dayjs(pushTime.value).diff(dayjs(), 'day')
  if (diffInMinutes <= 1 && row.icon !== mockIcon) {
    return 'mark-new'
  } else {
    return ''
  }
}

const tradeTypeOptions = computed(() => [
  {
    content: $t('common.all'),
    key: void 0
  },
  {
    content: $t('common.spot'),
    key: CapitalFlow.SPOT_AGGREGATION
  },
  {
    content: $t('common.futures'),
    key: CapitalFlow.FUTURES_AGGREGATION
  }
])

const isEmpty = computed(() => {
  if (loading.value) return false
  return !total.value && !filters.value.length && !queryParams.keyword && !queryParams.tradeType
})

const tokenSelectQueryParams = {
  isBinance: true
}
</script>

<template>
  <div class="long-inflow-alert">
    <FadeTransition>
      <History v-if="isEmpty" class="mt-16px" :type="AIGEMsType.LONG" />
      <div v-else>
        <div class="mt-16px flex flex-items-center flex-justify-between gap-32px">
          <div />
          <div class="flex-shrink-0 flex flex-items-center gap-16px">
            <TokenSelect v-model="queryParams.keyword" :query-params="tokenSelectQueryParams" style="width: 200px;" />
            <UpdateTime
              ref="updateTime"
              :refresh-fn="refreshFn"
              :track-api="api_getFundsMovementPage"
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
          :row-class-name="rowClassName"
          :stripe="false"
          data-key="id"
          @row-click="onRowClick"
          @reload="reload"
        >
          <template #head.tradeType>
            <HeadSelect v-model="queryParams.tradeType" :title="$t('common.type')" :options="tradeTypeOptions" />
          </template>
          <template #head.IAF="{ title, tip }">
            <HeadFilter
              v-model="filters"
              :title
              :tip
              :min="0"
              data-index="number24h"
              multiple
            />
          </template>
          <template #head.MAF="{ title, tip }">
            <HeadFilter
              v-model="filters"
              :title
              :tip
              :min="0"
              data-index="numberNot24h"
              multiple
            />
          </template>
          <template #expand="{ rowData }">
            <AlertExpand :data="rowData" />
          </template>
        </Table>
      </div>
    </FadeTransition>
  </div>
</template>

<style scoped lang="less">
.long-inflow-alert {
  :deep(.mark-new) {
    td {
      background: var(--v-state-brand-1-75);
    }

    &:hover {
      td {
        background: var(--v-state-brand-1-100);
      }
    }
  }
}
</style>
