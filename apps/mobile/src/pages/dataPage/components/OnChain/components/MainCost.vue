<script setup lang="ts">
import type { Column } from '@/components/Table'
import { api_qualityRank } from '@valulu/api/analysis'
import { usePagination } from 'alova/client'
import CoinImage from '@/components/CoinImage'
import SvgIcon from '@/components/SvgIcon'
import { Table } from '@/components/Table'
import TradePopup from '@/components/TradePopup'
import { useFullSwitch } from '@/hooks/useFullSwitch'
import { useAppStore } from '@/stores/app'
import { $b, $t } from '@/utils'
import { trackAlovaHook } from '@/utils/analytics'
import { renderNumber, renderPercent, renderPercentChange, renderPrice } from '@/utils/tableColumnRender'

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

const router = useRouter()
const { isFullscreen, handleFullSwitch, safeAreaTop } = useFullSwitch()
const tradePopupRef = useTemplateRef<InstanceType<typeof TradePopup>>('tradePopupRef')

function onRowClick(rowData: any) {
  router.push({
    path: '/pages/token/index',
    query: {
      keyword: rowData.keyword
    }
  })
}

function handleTrade(vsTokenId: number | string | null | undefined) {
  if (vsTokenId === null || vsTokenId === undefined || vsTokenId === '') return
  void tradePopupRef.value?.open({ vsTokenId })
}

const columns = computed<Array<Column>>(() => [
  {
    title: `${$t('common.token')}/${$t('common.MC')}`,
    dataIndex: 'marketCap',
    fixed: 'left',
    sort: true,
    slot: 'symbol'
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
    title: '交易',
    slot: 'trade',
    fixed: 'right',
    width: '80rpx',
    align: 'right'
  }
])
const fullScreenColumns = computed<Array<Column>>(() => [
  {
    title: `${$t('common.token')}/${$t('common.MC')}`,
    dataIndex: 'marketCap',
    fixed: 'left',
    sort: true,
    slot: 'symbol'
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
    title: `${$t('common.holdingCost')}($)`,
    dataIndex: 'cost',
    align: 'right',
    sort: true,
    render: renderPrice
  },
  {
    title: $t('common.circulationRate'),
    dataIndex: 'circulationRate',
    align: 'right',
    sort: true,
    render: renderPercent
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
  },
  {
    title: '交易',
    slot: 'trade',
    fixed: 'right',
    width: '80rpx',
    align: 'right'
  }
])

const tableRef = useTemplateRef<InstanceType<typeof Table>>('table')

function onReload() {
  tableRef.value?.reload()
}

const appStore = useAppStore()
</script>

<template>
  <view
    class="main-cost"
    :class="{ fullscreen: isFullscreen }"
    :style="isFullscreen ? { paddingTop: `${safeAreaTop + 16}rpx` } : undefined"
  >
    <Table
      ref="table"
      v-model:page="page"
      v-model:page-size="pageSize"
      v-model:sorter="sorter"
      :data
      :columns="fullScreenColumns"
      :total
      :loading
      data-key="keyword"
      padding-bottom="var(--tabbar-height)"
      @row-click="onRowClick"
      @reload="reload"
    >
      <template #head.symbol="{ title }">
        <SvgIcon icon="FullSwitch" size="48rpx" :color="appStore.semanticColor.icon['950']" @click="handleFullSwitch" />
        {{ title }}
      </template>
      <template #body.symbol="{ rowData }">
        <view class="flex flex-items-center gap-24rpx">
          <CoinImage :src="rowData.icon" size="64" />
          <view>
            <view class="text-body-3b color-text-950">
              {{ rowData.symbol }}
            </view>
            <view class="text-caption-2 color-text-500">
              {{ $b(rowData.marketCap).toFormatKMB() }}
            </view>
          </view>
        </view>
      </template>
      <template #body.trade="{ rowData }">
        <text v-if="rowData.keyword" class="trade-button text-caption-1b color-text-brand-1" @click.stop="handleTrade(rowData.keyword)">
          交易
        </text>
      </template>
    </Table>
    <TradePopup ref="tradePopupRef" />
  </view>
</template>

<style lang="less" scoped>
.main-cost {
  height: 100%;
  &.fullscreen {
    width: 100vw;
    height: 100vh;
    position: fixed;
    padding: 0 32rpx 0;
    top: 0;
    left: 0;
    z-index: 9999;
    background: var(--v-bg-000);
  }
}

.trade-button {
  white-space: nowrap;
}
</style>
