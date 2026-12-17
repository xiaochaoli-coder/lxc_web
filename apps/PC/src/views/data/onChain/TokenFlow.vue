<script setup lang="ts">
import type { Column } from '@/components/Table'
import type { Time } from '@/components/TimeSelect'
import {
  api_getCoinExchangeFlowPage,
  api_getCoinExchangeFlowPageTime,
  api_getCoinExchangeUpdateDate
} from '@valulu/api/analysis'
import { UserRole } from '@valulu/enums'
import { guideTokenFlow } from '@valulu/guide'
import { mockTokenFlow } from '@valulu/mock'
import { usePagination, useRequest } from 'alova/client'
import Header from '@/components/Header'
import Page from '@/components/Page'
import Table, { HeadFilter } from '@/components/Table'
import TimeSelect from '@/components/TimeSelect'
import TokenSelect from '@/components/TokenSelect'
import UpdateTime from '@/components/UpdateTime'
import { useUserStore } from '@/stores/user'
import { trackAlovaHook } from '@/utils/analytics/alovaTrack'
import {
  adaptedQueryRender,
  renderMark,
  renderNumber,
  renderNumberChange,
  renderPercentTimes100Change,
  renderSymbol
} from '@/utils/tableColumnRender.tsx'

const queryParams = reactive<{
  time?: string
  vsTokenId?: string
}>({
  time: void 0,
  vsTokenId: void 0
})

const sorter = ref({
  column: 'inFlowValue',
  asc: false
})

const filters = ref([])

const updateTimeRef = useTemplateRef<InstanceType<typeof UpdateTime>>('updateTime')

const { loading, data, page, pageSize, pageCount, total, send, reload } = usePagination(
  (page, pageSize) =>
    api_getCoinExchangeFlowPage({
      page,
      pageSize,
      order: [sorter.value],
      filters: filters.value,
      ...queryParams
    }),
  {
    immediate: false,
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

loading.value = true

const userStore = useUserStore()
const DEFAULT_TIME: Time = [UserRole.ANONYMOUS, UserRole.REGULAR].includes(userStore.userRole) ? 'H1' : 'H12'
const { data: times } = useRequest(api_getCoinExchangeFlowPageTime).onSuccess(() => {
  queryParams.time = times.value.find((v: string) => v === DEFAULT_TIME) || times.value[0]
})

watch([queryParams, filters], reload, {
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
    title: `${$t('common.inflow')}($)`,
    dataIndex: 'inValue',
    align: 'right',
    sort: true,
    render: renderNumber
  },
  {
    title: `${$t('common.outflow')}($)`,
    dataIndex: 'outValue',
    align: 'right',
    sort: true,
    render: renderNumber
  },
  {
    title: `${$t('common.netInflow')}($)`,
    dataIndex: 'inFlowValue',
    align: 'right',
    sort: true,
    slot: 'netInflow',
    render: adaptedQueryRender(renderNumberChange)
  },
  {
    title: $t('common.netInflowChange'),
    tip: $t('common.netInflowChangeTip'),
    dataIndex: 'inFlowValueChange',
    align: 'right',
    sort: true,
    slot: 'netInflowChange',
    render: adaptedQueryRender(renderPercentTimes100Change)
  }
])

async function refreshFn() {
  try {
    return await api_getCoinExchangeUpdateDate({
      timeParticleEnum: queryParams.time
    })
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
</script>

<template>
  <Page max-width="100%">
    <Header :guide="guideTokenFlow" />
    <div class="mt-16px flex flex-items-center flex-justify-between gap-32px">
      <TimeSelect v-model="queryParams.time" :options="times" />
      <div class="flex-shrink-0 flex flex-items-center gap-16px">
        <TokenSelect v-model="queryParams.vsTokenId" style="width: 200px;" />
        <UpdateTime
          ref="updateTime"
          :refresh-fn="refreshFn"
          :track-api="api_getCoinExchangeFlowPage"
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
      :mock="mockTokenFlow"
      data-key="keyword"
      @row-click="onRowClick"
      @reload="reload"
    >
      <template #head.netInflow="{ title }">
        <HeadFilter
          v-model="filters"
          :title
          data-index="inFlowValue"
        />
      </template>
      <template #head.netInflowChange="{ title }">
        <HeadFilter
          v-model="filters"
          :title
          data-index="inFlowValueChange"
          suffix="%"
        />
      </template>
    </Table>
  </Page>
</template>

<style scoped lang="less">

</style>
