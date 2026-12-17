<script lang="ts" setup>
import type { Column } from '@/components/Table'
import { api_coinRank } from '@valulu/api/analysis'
import { usePagination } from 'alova/client'
import CoinImage from '@/components/CoinImage'
import SvgIcon from '@/components/SvgIcon'
import { Table } from '@/components/Table'
import TradePopup from '@/components/TradePopup'
import { useFullSwitch } from '@/hooks/useFullSwitch'
import { useAppStore } from '@/stores/app'
import { $b } from '@/utils'
import { trackAlovaHook } from '@/utils/analytics'
import { renderNumber, renderPercentChange, renderPrice } from '@/utils/tableColumnRender'

const sorter = ref({
  column: 'marketCap',
  asc: false
})

const { loading, data, page, pageSize, pageCount, total, send, reload } = usePagination(
  (page, pageSize) =>
    api_coinRank({
      page,
      pageSize,
      order: [
        sorter.value
        // { column: 'marketCap', asc: false }
      ],
      type: 1
    }),
  {
    initialData: {
      total: 0,
      data: []
    },
    initialPageSize: 20,
    data: (response: any) => response.list
  }
).onSuccess(res => {
  trackAlovaHook(res, '/TopLists/TopGainers')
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
    title: `${$t('common.price')}($)`,
    dataIndex: 'price',
    align: 'right',
    render: renderPrice
  },
  {
    title: `24${$t('time.H')}${$t('common.VOLUSDT')}`,
    tip: $t('common.VOLUSDTTip'),
    dataIndex: 'volume24h',
    align: 'right',
    render: renderNumber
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
    title: `${$t('common.price')}($)`,
    dataIndex: 'price',
    align: 'right',
    render: renderPrice
  },
  {
    title: `24${$t('time.H')}${$t('common.VOLUSDT')}`,
    tip: $t('common.VOLUSDTTip'),
    dataIndex: 'volume24h',
    align: 'right',
    render: renderNumber
  },
  {
    title: `${$t('common.priceChange')}(1${$t('time.H')}%)`,
    dataIndex: 'percentChange1h',
    align: 'right',
    sort: true,
    render: renderPercentChange
  },
  {
    title: `${$t('common.priceChange')}(24${$t('time.H')}%)`,
    dataIndex: 'percentChange24h',
    align: 'right',
    sort: true,
    render: renderPercentChange
  },
  {
    title: `${$t('common.priceChange')}(7${$t('time.D')}%)`,
    dataIndex: 'percentChange7d',
    align: 'right',
    sort: true,
    render: renderPercentChange
  },
  {
    title: `${$t('common.priceChange')}(30${$t('time.D')}%)`,
    dataIndex: 'percentChange30d',
    align: 'right',
    sort: true,
    render: renderPercentChange
  },
  {
    title: `${$t('common.priceChange')}(60${$t('time.D')}%)`,
    dataIndex: 'percentChange60d',
    align: 'right',
    sort: true,
    render: renderPercentChange
  },
  {
    title: `${$t('common.priceChange')}(90${$t('time.D')}%)`,
    dataIndex: 'percentChange90d',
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

const appStore = useAppStore()
</script>

<template>
  <view
    class="top-gainers"
    :class="{ fullscreen: isFullscreen }"
    :style="isFullscreen ? { paddingTop: `${safeAreaTop + 16}rpx` } : undefined"
  >
    <Table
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
        <text v-if="rowData.vsTokenId" class="trade-button text-caption-1b color-text-brand-1" @click.stop="handleTrade(rowData.vsTokenId)">
          交易
        </text>
      </template>
    </Table>
    <TradePopup ref="tradePopupRef" />
  </view>
</template>

<style lang="less" scoped>
.top-gainers {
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
