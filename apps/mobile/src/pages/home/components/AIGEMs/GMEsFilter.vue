<script setup lang="tsx">
import type { FilterParams } from './components/RankFilter/useFilter'
import type { Column } from '@/components/Table'
import { api_getChangeCoinUpdateTime } from '@valulu/api/chance'
import { api_pointTaskComplete } from '@valulu/api/point'
import { api_getFilterTreadCoinPage } from '@valulu/api/trade'
import { AIGEMsType } from '@valulu/enums'
import { usePagination, useRequest } from 'alova/client'
import { Table } from '@/components/Table'
import { useAppStore } from '@/stores/app'
import { usePointTaskStore } from '@/stores/pointTask'
import { useUserStore } from '@/stores/user'
import { $t } from '@/utils'
import { trackAlovaHook } from '@/utils/analytics'
import { renderNumber, renderPercent, renderPercentChange, renderPrice, renderSymbol } from '@/utils/tableColumnRender'
import FreeFilter from './components/FreeFilter/FreeFilter.vue'
import RankFilter from './components/RankFilter/RankFilter.vue'
import { generateQueryParams, getDefaultQueryParams } from './components/RankFilter/useFilter'

const tabs = [
  { label: $t('AIGEMs.customFilter'), value: AIGEMsType.CUSTOM_FILTER, component: FreeFilter },
  { label: $t('AIGEMs.rankFilter'), value: AIGEMsType.RANK_FILTER, component: RankFilter }
]

const currentType = ref<AIGEMsType>(AIGEMsType.CUSTOM_FILTER)
const userStore = useUserStore()

const currentComponent = computed(() => {
  return tabs.find(tab => tab.value === currentType.value)?.component
})

const { data: updateTime, send: getUpdateTime } = useRequest(api_getChangeCoinUpdateTime, {
  immediate: false
})

function initQueryParams() {
  const filter = getDefaultQueryParams()
  return {
    type: currentType.value,
    id: '',
    name: '',
    remark: '',
    filter
  }
}

const queryParams = ref(initQueryParams())

watch(currentType, () => {
  queryParams.value.filter = initQueryParams().filter
})

const sorter = ref({
  column: 'marketCap',
  asc: false
})

function formatterQueryParams(queryParams: any) {
  return {
    ...queryParams
    // percentChangeBegin: queryParams.percentChangeBegin ? queryParams.percentChangeBegin / 100 : undefined,
    // percentChangeEnd: queryParams.percentChangeEnd ? queryParams.percentChangeEnd / 100 : undefined,
    // deviationBegin: queryParams.deviationBegin ? queryParams.deviationBegin / 100 : undefined,
    // deviationEnd: queryParams.deviationEnd ? queryParams.deviationEnd / 100 : undefined,
    // costChangeBegin: queryParams.costChangeBegin ? queryParams.costChangeBegin / 100 : undefined,
    // costChangeEnd: queryParams.costChangeEnd ? queryParams.costChangeEnd / 100 : undefined,
    // circulationRateBegin: queryParams.circulationRateBegin ? queryParams.circulationRateBegin / 100 : undefined,
    // circulationRateEnd: queryParams.circulationRateEnd ? queryParams.circulationRateEnd / 100 : undefined
  }
}

const { loading, data, page, pageSize, pageCount, total, send, reload } = usePagination<any, any, any>(
  (page, pageSize) => {
    getUpdateTime()

    let isVolume
    const order = []
    if (sorter.value) {
      const { column } = sorter.value
      if (column.startsWith('volumes') || column.startsWith('inflows')) {
        order.push({
          ...sorter.value,
          column: column.split(/[()]/)[1]!.replace(/(\d+)(\D+)/g, (match, p1, p2) => `${p2}${p1}`)
        })
        isVolume = column.startsWith('volumes')
      } else {
        order.push(sorter.value)
      }
    }

    return api_getFilterTreadCoinPage({
      page,
      pageSize,
      order,
      isVolume,
      type: currentType.value,
      ...generateQueryParams(),
      ...formatterQueryParams(queryParams.value.filter)
    })
  },
  {
    initialData: {
      total: 0,
      data: []
    },
    // initialPage: 1,
    // initialPageSize: 20,
    data: (data: any) => data.list,
    immediate: false
  }
).onSuccess(res => {
  trackAlovaHook(res, '/AIGEMs/AILongShort/GEMsFilters')
})

const columns: Array<Column> = [
  // {
  //   type: 'index',
  //   title: '#',
  //   render: (data, column, value, index) => index + 1
  // },
  {
    title: $t('common.token'),
    dataIndex: 'symbol',
    render: renderSymbol
  },
  {
    title: `${$t('common.price')}($)`,
    dataIndex: 'price',
    align: 'right',
    render: renderPrice
  },
  {
    title: $t('common.marketCap'),
    dataIndex: 'marketCap',
    align: 'right',
    sort: true,
    render: renderNumber
  },
  {
    title: $t('common.circulationRate'),
    dataIndex: 'circulationRate',
    align: 'right',
    sort: true,
    render: renderPercent
  },
  {
    title: `${$t('common.holdingCost')}($)`,
    dataIndex: 'cost',
    align: 'right',
    sort: true,
    render: renderPrice
  },
  {
    title: $t('common.costChange'),
    dataIndex: 'costChange',
    align: 'right',
    sort: true,
    render: renderPercentChange
  },
  {
    title: $t('common.deviation'),
    dataIndex: 'deviation',
    align: 'right',
    sort: true,
    render: renderPercentChange
  }

  // {
  //   title: $t('common.inflow'),
  //   dataIndex: 'inflow',
  //   align: 'right',
  //   sort: true,
  //   render: renderNumber
  // },
  // {
  //   title: $t('common.volume'),
  //   dataIndex: 'volume',
  //   align: 'right',
  //   sort: true,
  //   render: renderNumber
  // },
  // {
  //   title: $t('common.riseAndFall'),
  //   dataIndex: 'percentChange',
  //   align: 'right',
  //   sort: true,
  //   render: renderNumber
  // },
]

const appStore = useAppStore()
const router = useRouter()

function onRowClick(rowData: any) {
  router.push({
    path: '/pages/token/index',
    query: {
      keyword: rowData.keyword
    }
  })
}

const popupVisible = ref(false)

function handleChange(filter: FilterParams) {
  // console.log('filter', filter)
  queryParams.value.filter = filter
}

/** 成功完成「首次使用筛选」后不再请求，避免每次点确定都打接口；失败不标记，可重试 */
const noviceFilterTaskCompleteDone = ref(false)
const NOVICE_FILTER_TASK_KEY = 'NOVICE_FILTER'
const pointTaskStore = usePointTaskStore()
async function tryCompleteNoviceFilterPointTask() {
  if (!userStore.isLogin) return
  if (noviceFilterTaskCompleteDone.value) return
  try {
    await api_pointTaskComplete({ taskKey: NOVICE_FILTER_TASK_KEY })
    noviceFilterTaskCompleteDone.value = true
    pointTaskStore.bumpTaskListReload()
  } catch {
    // 错误由 alova 统一处理
  }
}

const tableRef = ref<InstanceType<typeof Table> | null>(null)

function handleSearch() {
  popupVisible.value = false
  tableRef.value?.reload()
  tryCompleteNoviceFilterPointTask()
}

function handleClear() {
  queryParams.value.filter = initQueryParams().filter
}
</script>

<template>
  <view class="GEMs-filter">
    <view class="operator">
      <v-svg-icon icon="Filter2" size="48rpx" :color="appStore.semanticColor.icon['950']" @click="popupVisible = true" />
      <v-root-portal>
        <wd-popup v-model="popupVisible" safe-area-inset-bottom position="bottom" :z-index="101">
          <view class="h-1250rpx p-32rpx flex flex-col gap-32rpx">
            <view class="flex justify-between items-center">
              <view class="flex items-center gap-48rpx text-body-3">
                <view
                  v-for="item in tabs"
                  :key="item.value"
                  :class="currentType === item.value ? 'text-body-3b color-text-brand-1' : 'text-body-3 color-text-950'"
                  @click="currentType = item.value"
                >
                  {{ item.label }}
                </view>
              </view>
              <v-svg-icon icon="Delete1" :color="appStore.semanticColor.icon['950']" size="48" @tap="popupVisible = false" />
            </view>

            <component :is="currentComponent" class="flex-1 overflow-y-auto" :filter-data="queryParams.filter" @change="handleChange" />

            <view class="flex justify-between items-center gap-32rpx">
              <wd-button class="flex-1" size="large" variant="plain" @click="handleClear">
                {{ $t('common.reset') }}
              </wd-button>
              <wd-button class="flex-1" size="large" @click="handleSearch">
                {{ $t('common.confirm') }}
              </wd-button>
            </view>
          </view>
        </wd-popup>
      </v-root-portal>
    </view>

    <view class="flex-1 overflow-hidden">
      <Table
        ref="tableRef"
        v-model:page="page"
        v-model:page-size="pageSize"
        v-model:sorter="sorter"
        :data
        :columns
        :total
        :loading
        data-key="keyword"
        padding-bottom="var(--tabbar-height)"
        @row-click="onRowClick"
        @reload="reload"
      >
        <template #empty>
          <v-empty>
            <template #tip>
              <wd-button class="mt-64rpx" @click="popupVisible = true">
                {{ $t('route.GEMsFilters') }}
              </wd-button>
            </template>
          </v-empty>
        </template>
      </Table>
    </view>
  </view>
</template>

<style scoped lang="less">
.GEMs-filter {
  height: 100%;
  display: flex;
  flex-direction: column;

  .operator {
    height: 80rpx;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    //border-bottom: 2rpx solid var(--v-border-200);
    gap: 32rpx;
  }
}
</style>
