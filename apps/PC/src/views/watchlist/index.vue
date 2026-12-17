<script lang="tsx" setup>
import type { TagValue } from '@/views/AIGEMs/types.ts'
import { api_getChangeCoinUpdateTime } from '@valulu/api/chance'
import { api_getCustomTreadCoinPage } from '@valulu/api/trade'
import { AIGEMsType } from '@valulu/enums'
import { guideWatchlist } from '@valulu/guide'
import { useStorage } from '@vueuse/core'
import { usePagination } from 'alova/client'
import Header from '@/components/Header'
import Page from '@/components/Page'
import SvgIcon from '@/components/SvgIcon'
import Table from '@/components/Table'
import UpdateTime from '@/components/UpdateTime'
import { useAppStore } from '@/stores/app.ts'
import { trackAlovaHook } from '@/utils/analytics/alovaTrack'
import { HistoricalPricesType, MarketCapType, PublicSentimentType } from '@/views/AIGEMs/types.ts'

import { useColumns } from '@/views/AIGEMs/useColumns.tsx'
import Expand from './components/Expand.vue'

const sorter = ref({
  column: 'marketCap',
  asc: false
})

const tagList = useStorage<Array<TagValue>>('watchlist-tags', [
  HistoricalPricesType.MAX_GAIN,
  HistoricalPricesType.DRAWDOWN,
  HistoricalPricesType.MARK_PRICE,
  HistoricalPricesType.MARK_TIME,
  PublicSentimentType.LONG,
  PublicSentimentType.SHORT,
  MarketCapType.MARKET_CAP,
  MarketCapType.CIRCULATION_RATE
])

const {
  extraQueryParams,
  columns,
  getOrder
} = useColumns(AIGEMsType.MARK, tagList)

const updateTimeRef = useTemplateRef<InstanceType<typeof UpdateTime>>('updateTime')

const { loading, data, page, pageSize, pageCount, total, send, reload } = usePagination(
  (page, pageSize) =>
    api_getCustomTreadCoinPage({
      page,
      pageSize,
      order: getOrder(sorter.value),
      ...extraQueryParams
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

async function refreshFn() {
  try {
    return await api_getChangeCoinUpdateTime()
  } catch (err) {
    console.log(err)
    throw err
  }
}

const LayoutDialog = defineAsyncComponent(() => import('@/views/AIGEMs/components/LayoutDialog.vue'))
const layoutDialogRef = useTemplateRef<InstanceType<typeof LayoutDialog>>('layoutDialog')

function handleLayoutDialog() {
  layoutDialogRef.value?.open([...tagList.value])
}

function onLayoutChange(list: Array<TagValue>) {
  tagList.value = list
  reload()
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

const appStore = useAppStore()
</script>

<template>
  <Page max-width="100%">
    <Header :guide="guideWatchlist" />
    <div class="flex flex-items-center flex-justify-between">
      <div />
      <SvgIcon
        class="cursor-pointer"
        icon="TimeSet3"
        size="28"
        :color="appStore.semanticColor.icon['950']"
        @click="handleLayoutDialog"
      />
    </div>
    <div class="mt-16px flex flex-items-center flex-justify-between gap-32px">
      <div />
      <UpdateTime
        ref="updateTime"
        :refresh-fn="refreshFn"
        :track-api="api_getCustomTreadCoinPage"
        auto
        @reload="reload"
      />
    </div>
    <Table
      v-model:page="page"
      v-model:page-size="pageSize"
      v-model:sorter="sorter"
      :columns
      :data
      :loading
      :total
      class="mt-16px"
      data-key="keyword"
      @reload="reload"
      @row-click="onRowClick"
    >
      <template #expand="{ rowData }">
        <Expand :data="rowData" />
      </template>
    </Table>
    <LayoutDialog ref="layoutDialog" :type="AIGEMsType.MARK" @change="onLayoutChange" />
  </Page>
</template>

<style lang="less" scoped>

</style>
