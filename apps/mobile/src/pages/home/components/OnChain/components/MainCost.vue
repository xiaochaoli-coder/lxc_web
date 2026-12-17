<script setup lang="ts">
import type { Column } from '@/components/Table'
import { api_qualityRank } from '@valulu/api/analysis'
import { usePagination } from 'alova/client'
import { Table } from '@/components/Table'
import TokenPopup from '@/components/TokenPopup'
import { $t } from '@/utils'
import { trackAlovaHook } from '@/utils/analytics'
import { renderNumber, renderPercent, renderPercentChange, renderPrice, renderSymbol } from '@/utils/tableColumnRender'

const queryParams = reactive<{
  vsTokenId?: string
}>({
  vsTokenId: void 0
})

const sorter = ref({
  column: 'marketCap',
  asc: false
})

const { loading, data, page, pageSize, pageCount, total, send, reload } = usePagination(
  (page, pageSize) =>
    api_qualityRank({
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
    data: (response: any) => response.list
  }
).onSuccess(res => {
  trackAlovaHook(res, '/OnChain/MainCost')
})

watch(queryParams, onReload, {
  deep: true
})

const columns = computed<Array<Column>>(() => [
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
    render: renderNumber
  },
  {
    title: `24${$t('time.H')}${$t('common.VOLUSDT')}`,
    dataIndex: 'tranAmount',
    align: 'right',
    sort: true,
    render: renderNumber
  },
  {
    title: $t('common.activeAddresses'),
    dataIndex: 'active',
    align: 'right',
    sort: true,
    render: renderNumber
  },
  {
    title: $t('common.newAddresses'),
    dataIndex: 'newly',
    align: 'right',
    sort: true,
    render: renderNumber
  },
  {
    title: `${$t('common.price')}($)`,
    dataIndex: 'price',
    align: 'right',
    sort: true,
    render: renderPrice
  },
  {
    title: `${$t('common.priceChange')}(24${$t('time.H')})`,
    dataIndex: 'percentChange24h',
    align: 'right',
    sort: true,
    render: renderPercentChange
  }
])

const router = useRouter()

function onRowClick(rowData: any) {
  router.push({
    path: '/pages/token/index',
    query: {
      keyword: rowData.keyword
    }
  })
}

const tableRef = useTemplateRef<InstanceType<typeof Table>>('table')

function onReload() {
  tableRef.value?.reload()
}
</script>

<template>
  <view class="main-cost px-32rpx">
    <TokenPopup v-model="queryParams.vsTokenId" class="pb-32rpx" />
    <view class="flex-1 overflow-hidden">
      <Table
        ref="table"
        v-model:page="page"
        v-model:page-size="pageSize"
        v-model:sorter="sorter"
        :data
        :columns
        :total
        :loading
        data-key="keyword"
        @row-click="onRowClick"
        @reload="reload"
      />
    </view>
  </view>
</template>

<style lang="scss" scoped>
.main-cost {
  overflow: hidden;
  position: fixed;
  top: calc(128rpx + var(--status-bar-height));
  right: 0;
  bottom: var(--tabbar-height);
  left: 0;
  display: flex;
  flex-direction: column;
}
</style>
