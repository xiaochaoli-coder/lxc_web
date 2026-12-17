<script setup lang="tsx">
import type { Column } from '@/components/Table'
import { api_allChainName, api_pageList } from '@valulu/api/alphaToken'
import { guideAlpha } from '@valulu/guide'
import { usePagination, useRequest } from 'alova/client'
import AIScore from '@/components/AIScore'
import Header from '@/components/Header'
import Page from '@/components/Page'
import Table from '@/components/Table'
import { RenderSymbol } from '@/components/TableColumnRender'
import Tabs from '@/components/Tabs'
import UpdateTime from '@/components/UpdateTime'
import { $t } from '@/utils'
import { trackAlovaHook } from '@/utils/analytics/alovaTrack'
import { renderNumber, renderPercentChange, renderPrice, renderSymbol } from '@/utils/tableColumnRender.tsx'
import { getChainIcon } from '@/utils/virtualBaseInfo.ts'
import RiskExpand from '@/views/AIGEMs/components/RiskExpand.vue'

const chainNameList = ref<Array<any>>([])
useRequest(api_allChainName).onSuccess(({ data }) => {
  chainNameList.value = [
    {
      label: $t('common.all'),
      value: void 0
    },
    ...data.map(v => ({
      label: v,
      value: v
    }))
  ]
})

const queryParams = reactive<{
  chainName?: string
}>({
  chainName: void 0
})

const sorter = ref({
  column: 'marketCap',
  asc: false
})

const updateTimeRef = useTemplateRef<InstanceType<typeof UpdateTime>>('updateTime')

const { loading, data, page, pageSize, pageCount, total, send, reload } = usePagination(
  (page, pageSize) =>
    api_pageList({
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
    title: $t('common.chain'),
    dataIndex: 'chainName',
    render: (data, column, value, index) => {
      return <RenderSymbol src={getChainIcon(data.chainName) || ''} symbol={value} />
    }
  },
  {
    title: `${$t('common.price')}($)`,
    dataIndex: 'price',
    align: 'right',
    render: renderPrice
  },
  {
    title: `${$t('common.priceChange')}(24${$t('time.H')}%)`,
    dataIndex: 'pricePercentChange24h',
    align: 'right',
    sort: true,
    render: renderPercentChange
  },
  {
    title: `24${$t('time.H')}${$t('common.VOLUSDT')}`,
    tip: $t('common.VOLUSDTTip'),
    dataIndex: 'volume24h',
    align: 'right',
    sort: true,
    render: renderNumber
  },
  {
    title: $t('common.marketCap'),
    dataIndex: 'marketCap',
    align: 'right',
    sort: true,
    render: renderNumber
  }
])

async function refreshFn() {
  try {
    return Date.now()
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
  <Page>
    <Header :guide="guideAlpha" />
    <Tabs v-model="queryParams.chainName" class="mt-16px" :options="chainNameList" />
    <div class="mt-16px flex flex-items-center flex-justify-between gap-32px">
      <div />
      <UpdateTime
        ref="updateTime"
        :refresh-fn="refreshFn"
        :track-api="api_pageList"
        auto
        @reload="reload"
      />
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
      data-key="id"
      @row-click="onRowClick"
      @reload="reload"
    >
      <template #body.AIScore="{ rowData }">
        <AIScore :score="rowData.score" />
      </template>
      <template #expand="{ rowData }">
        <RiskExpand :data="rowData" />
      </template>
    </Table>
  </Page>
</template>

<style scoped lang="less">

</style>
