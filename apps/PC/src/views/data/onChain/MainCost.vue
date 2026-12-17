<script setup lang="ts">
import type { Column } from '@/components/Table'
import { api_qualityRank } from '@valulu/api/analysis'
import { guideMainCost } from '@valulu/guide'
import { usePagination } from 'alova/client'
import Header from '@/components/Header'
import Page from '@/components/Page'
import Table, { HeadFilter } from '@/components/Table'
import TokenSelect from '@/components/TokenSelect'
import { trackAlovaHook } from '@/utils/analytics/alovaTrack'
import {
  adaptedQueryRender,
  renderMark,
  renderNumber,
  renderPercent,
  renderPercentChange,
  renderPrice,
  renderSymbol
} from '@/utils/tableColumnRender.tsx'

const queryParams = reactive<{
  vsTokenId?: string
}>({
  vsTokenId: void 0
})

const sorter = ref({
  column: 'marketCap',
  asc: false
})

const filters = ref([])

const { loading, data, page, pageSize, pageCount, total, send, reload } = usePagination(
  (page, pageSize) =>
    api_qualityRank({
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
    data: (response: any) => response.list
  }
).onSuccess(trackAlovaHook)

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
    title: `${$t('common.holdingCost')}($)`,
    dataIndex: 'cost',
    align: 'right',
    sort: true,
    slot: 'holdingCost',
    render: adaptedQueryRender(renderPrice)
  },
  {
    title: $t('common.costChange'),
    dataIndex: 'costChange',
    align: 'right',
    sort: true,
    slot: 'costChange',
    render: adaptedQueryRender(renderPercentChange)
  },
  {
    title: $t('common.deviation'),
    dataIndex: 'deviation',
    align: 'right',
    sort: true,
    slot: 'deviation',
    render: adaptedQueryRender(renderPercentChange)
  },
  {
    title: $t('common.circulationRate'),
    dataIndex: 'circulationRate',
    align: 'right',
    sort: true,
    render: renderPercent
  },
  {
    title: $t('common.marketCap'),
    dataIndex: 'marketCap',
    align: 'right',
    sort: true,
    slot: 'marketCap',
    render: adaptedQueryRender(renderNumber)
  },
  {
    title: `24${$t('time.H')}${$t('common.VOLUSDT')}`,
    tip: $t('common.VOLUSDTTip'),
    dataIndex: 'tranAmount',
    align: 'right',
    sort: true,
    slot: 'VOLUSDT',
    render: adaptedQueryRender(renderNumber)
  },
  {
    title: $t('common.activeAddresses'),
    dataIndex: 'active',
    align: 'right',
    sort: true,
    slot: 'activeAddresses',
    render: adaptedQueryRender(renderNumber)
  },
  {
    title: $t('common.newAddresses'),
    dataIndex: 'newly',
    align: 'right',
    sort: true,
    slot: 'newAddresses',
    render: adaptedQueryRender(renderNumber)
  },
  {
    title: `${$t('common.price')}($)`,
    dataIndex: 'price',
    align: 'right',
    sort: true,
    slot: 'price',
    render: adaptedQueryRender(renderPrice)
  },
  {
    title: `${$t('common.priceChange')}(24${$t('time.H')}%)`,
    dataIndex: 'percentChange24h',
    align: 'right',
    sort: true,
    slot: 'priceChange',
    render: adaptedQueryRender(renderPercentChange)
  }
])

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
    <Header :guide="guideMainCost" />
    <div class="mt-16px flex flex-items-center flex-justify-between gap-32px">
      <div />
      <TokenSelect v-model="queryParams.vsTokenId" style="max-width: 320px;" />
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
      <template #head.holdingCost="{ title }">
        <HeadFilter
          v-model="filters"
          :title
          data-index="cost"
          suffix="$"
        />
      </template>
      <template #head.costChange="{ title }">
        <HeadFilter
          v-model="filters"
          :title
          :value-formatter="value => value / 100"
          data-index="costChange"
          suffix="%"
        />
      </template>
      <template #head.deviation="{ title }">
        <HeadFilter
          v-model="filters"
          :title
          :value-formatter="value => value / 100"
          data-index="deviation"
          suffix="%"
        />
      </template>
      <template #head.marketCap="{ title }">
        <HeadFilter
          v-model="filters"
          :title
          data-index="marketCap"
        />
      </template>
      <template #head.VOLUSDT="{ title }">
        <HeadFilter
          v-model="filters"
          :title
          data-index="tranAmount"
        />
      </template>
      <template #head.activeAddresses="{ title }">
        <HeadFilter
          v-model="filters"
          :title
          data-index="active"
        />
      </template>
      <template #head.newAddresses="{ title }">
        <HeadFilter
          v-model="filters"
          :title
          data-index="newly"
        />
      </template>
      <template #head.price="{ title }">
        <HeadFilter
          v-model="filters"
          :title
          data-index="price"
          suffix="$"
        />
      </template>
      <template #head.priceChange="{ title }">
        <HeadFilter
          v-model="filters"
          :title
          data-index="percentChange24h"
          suffix="%"
        />
      </template>
    </Table>
  </Page>
</template>

<style scoped lang="less">

</style>
