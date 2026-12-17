<script setup lang="tsx">
import type { TagValue } from '@/views/AIGEMs/types.ts'
import { api_getChangeCoinUpdateTime } from '@valulu/api/chance'
import { api_getFilterTreadCoinPage } from '@valulu/api/trade'
import { AIGEMsType } from '@valulu/enums'
import { useStorage } from '@vueuse/core'
import { usePagination } from 'alova/client'
import SvgIcon from '@/components/SvgIcon'
import Table from '@/components/Table'
import { RenderPercentChange } from '@/components/TableColumnRender'
import UpdateTime from '@/components/UpdateTime'
import { useAppStore } from '@/stores/app.ts'
import { $t, formatTime } from '@/utils'
import { trackAlovaHook } from '@/utils/analytics/alovaTrack'
import { HoldingCostType, MarketCapType, PriceChangesType } from '@/views/AIGEMs/types.ts'
import { useAIGEMs } from '@/views/AIGEMs/useAIGEMs.ts'
import Filter from './components/Filter.vue'
import { useColumns } from './useColumns.tsx'

const tabs = computed(() => [
  { title: $t('AIGEMs.customFilter'), type: AIGEMsType.CUSTOM_FILTER },
  { title: $t('AIGEMs.rankFilter'), type: AIGEMsType.RANK_FILTER }
])

type ActiveFilterType = AIGEMsType.CUSTOM_FILTER | AIGEMsType.RANK_FILTER

const currentType = ref<ActiveFilterType>(AIGEMsType.CUSTOM_FILTER)

const tagList = useStorage<Array<TagValue | string>>('GEMs-filters-tags', [
  HoldingCostType.HOLDING_COST,
  HoldingCostType.COST_CHANGE,
  HoldingCostType.DEVIATION,
  MarketCapType.MARKET_CAP,
  PriceChangesType.H24,
  'volume-D180',
  'netInflow-D180'
])

const { extraQueryParams, columns, getOrder } = useColumns(AIGEMsType.CUSTOM_FILTER, tagList as Ref<Array<TagValue>>, false)

const updateTimeRef = useTemplateRef<InstanceType<typeof UpdateTime>>('updateTime')

interface TabState {
  filterParams: any
  sorter: { column: string, asc: boolean }
  page: number
  pageSize: number
}

type TabStatesType = {
  [K in ActiveFilterType]: TabState
}

const tabStates = ref<TabStatesType>({
  [AIGEMsType.CUSTOM_FILTER]: {
    filterParams: {},
    sorter: { column: 'marketCap', asc: false },
    page: 1,
    pageSize: 20
  },
  [AIGEMsType.RANK_FILTER]: {
    filterParams: {},
    sorter: { column: 'marketCap', asc: false },
    page: 1,
    pageSize: 20
  }
})

function createPagination(filterType: ActiveFilterType) {
  return usePagination(
    (page, pageSize) =>
      api_getFilterTreadCoinPage({
        page,
        pageSize,
        order: [getOrder(tabStates.value[filterType].sorter)],
        type: currentType.value,
        ...tabStates.value[filterType].filterParams,
        ...extraQueryParams
      }),
    {
      initialData: {
        total: 0,
        data: []
      },
      initialPageSize: 20,
      data: (response: any) => response.list,
      immediate: false,
      middleware: async (context, next) => {
        next()
        updateTimeRef.value?.refresh()
      }
    }
  ).onSuccess(trackAlovaHook)
}

const freePagination = createPagination(AIGEMsType.CUSTOM_FILTER)
const rankingPagination = createPagination(AIGEMsType.RANK_FILTER)

const { onLayoutDialogOpen } = useAIGEMs()

const LayoutDialog = defineAsyncComponent(() => import('./components/LayoutDialog.vue'))
const layoutDialogRef = useTemplateRef<InstanceType<typeof LayoutDialog>>('layoutDialog')

// onLayoutDialogOpen(type => {
//   if (type !== AIGEMsType.CUSTOM_FILTER) return
//   layoutDialogRef.value?.open([...tagList.value])
// })

function onLayoutChange(list: Array<TagValue>) {
  tagList.value = list
  reload()
}

const currentPagination = computed(() => {
  return currentType.value === AIGEMsType.CUSTOM_FILTER ? freePagination : rankingPagination
})

const loading = computed(() => currentPagination.value.loading.value)
const data = computed(() => currentPagination.value.data.value)
const total = computed(() => currentPagination.value.total.value)

const page = computed({
  get: () => currentPagination.value.page.value,
  set: val => {
    currentPagination.value.page.value = val
    tabStates.value[currentType.value].page = val
  }
})

const pageSize = computed({
  get: () => currentPagination.value.pageSize.value,
  set: val => {
    currentPagination.value.pageSize.value = val
    tabStates.value[currentType.value].pageSize = val
  }
})

const sorter = computed({
  get: () => tabStates.value[currentType.value].sorter,
  set: val => {
    tabStates.value[currentType.value].sorter = val
  }
})

async function refreshFn() {
  try {
    return await api_getChangeCoinUpdateTime()
  } catch (err) {
    console.log(err)
    throw err
  }
}

const router = useRouter()

function handleSearch(params: any) {
  tabStates.value[currentType.value].filterParams = params
  currentPagination.value.send()
}

function reload() {
  currentPagination.value.reload()
}

function onRowClick(rowData: any) {
  router.push({
    path: '/token',
    query: {
      keyword: rowData.keyword
    }
  })
}

// function onLayoutChange(list: Array<TagValue>) {
//   tagList.value = list
//   reload()
// }

function formatterNumber(value: number | string) {
  if (!Number(value) && value !== 0) return '--'
  return $b(value).toFormatKMB()
}

function formatterValue(data: any, key: string) {
  const [type, time] = key.split('-')
  const index = data.tradeTimeVos.findIndex((v: any) => v.time === time)
  if (!~index) return '--'

  const trade = data.tradeTimeVos[index]
  return type === 'volume' ? formatterNumber(trade.tradeAmount) : formatterNumber(trade.tradeInflow)
}

function formatterRanking(data: any, key: string) {
  const [type, time] = key.split('-')
  const index = data.tradeTimeVos.findIndex((v: any) => v.time === time)

  if (index === -1) return ''

  const trade = data.tradeTimeVos[index]
  return type === 'volume' ? trade.volumeRanking : trade.inFlowRanking
}

function formatterTime(key: string) {
  return formatTime(key.split('-')[1] as any)
}

function renderPercentChangeColumn(value: any) {
  if (!Number(value.value) && value.value !== 0) return '--'
  return <RenderPercentChange percent={value.value} />
}

const appStore = useAppStore()

function handleDialogOpen() {
  layoutDialogRef.value?.open([...tagList.value])
}
</script>

<template>
  <div>
    <t-tabs v-model="currentType">
      <t-tab-panel v-for="tab in tabs" :key="tab.type" class="mt-16px" :value="tab.type" :label="tab.title" :destroy-on-hide="false">
        <Filter :type="tab.type" @search="handleSearch" />
      </t-tab-panel>
    </t-tabs>

    <div class="mt-16px flex items-center justify-end gap-16px">
      <SvgIcon
        class="cursor-pointer"
        icon="TimeSet3"
        size="28"
        :color="appStore.semanticColor.icon['950']"
        @click="handleDialogOpen"
      />
      <UpdateTime ref="updateTime" :refresh-fn="refreshFn" :track-api="api_getFilterTreadCoinPage" auto @reload="reload" />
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
    >
      <template v-if="currentType === AIGEMsType.RANK_FILTER" #head.marketCap>
        {{ $t('common.marketCap') }}&nbsp;&nbsp;|&nbsp;&nbsp;{{ $t('common.ranking') }}
      </template>
      <template v-if="currentType === AIGEMsType.RANK_FILTER" #body.marketCap="{ rowData }">
        <div class="flex items-center justify-end gap-16px">
          <span>{{ formatterNumber(rowData.marketCap) }}</span>
          <span>{{ rowData.marketCapRanking }}</span>
        </div>
      </template>

      <template v-if="currentType === AIGEMsType.RANK_FILTER" #head.volume>
        {{ $t('common.volume') }}&nbsp;&nbsp;|&nbsp;&nbsp;{{ $t('common.ranking') }}
      </template>
      <template v-if="currentType === AIGEMsType.RANK_FILTER" #body.volume="{ column, rowData }">
        <div class="flex items-center justify-end gap-16px">
          <span>{{ formatterValue(rowData, column.dataIndex as string) }}</span>
          <span>{{ formatterRanking(rowData, column.dataIndex as string) }}</span>
        </div>
      </template>

      <template v-if="currentType === AIGEMsType.RANK_FILTER" #head.netInflow="{ dataIndex }">
        {{ $t('common.netInflow') }}({{ formatterTime(dataIndex as string) }})&nbsp;&nbsp;|&nbsp;&nbsp;{{ $t('common.ranking') }}
      </template>
      <template v-if="currentType === AIGEMsType.RANK_FILTER" #body.netInflow="{ column, rowData }">
        <div class="flex items-center justify-end gap-16px">
          <span>{{ formatterValue(rowData, column.dataIndex as string) }}</span>
          <span>{{ formatterRanking(rowData, column.dataIndex as string) }}</span>
        </div>
      </template>

      <template v-if="currentType === AIGEMsType.RANK_FILTER" #head.percentChange="{ title }">
        {{ title }}&nbsp;&nbsp;|&nbsp;&nbsp;{{ $t('common.ranking') }}
      </template>
      <template v-if="currentType === AIGEMsType.RANK_FILTER" #body.percentChange="{ column, rowData }">
        <div class="flex items-center justify-end gap-16px">
          <span><renderPercentChangeColumn :value="rowData[column.dataIndex as string]" /></span>
          <span>{{ rowData.percentChangeRanking[column.dataIndex as string]?.ranking ?? '--' }}</span>
        </div>
      </template>
    </Table>

    <LayoutDialog ref="layoutDialog" :type="currentType" @change="onLayoutChange" />
  </div>
</template>

<style scoped lang="scss"></style>
