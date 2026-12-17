<script setup lang="ts">
import type { CapitalFlow } from '@valulu/enums'
import type { Time } from '@/components/TimeSelectPopup'
import type UpdateTime from '@/components/UpdateTime'
import { api_getTimeTradePage } from '@valulu/api/trade'
import { usePagination } from 'alova/client'
import CoinImage from '@/components/CoinImage'
import SvgIcon from '@/components/SvgIcon'
import Table from '@/components/Table'
import TradePopup from '@/components/TradePopup'
import { useFullSwitch } from '@/hooks/useFullSwitch'
import { useAppStore } from '@/stores/app'
import { $b } from '@/utils'
import { trackAlovaHook } from '@/utils/analytics'
import { useColumns } from './useColumns'

interface Props {
  type: CapitalFlow
  time: Time
  updateTimeRef?: InstanceType<typeof UpdateTime> | null
}

const props = defineProps<Props>()

const sorter = ref({
  column: 'tradeInflow',
  asc: false
})

const filters = ref([])
const { isFullscreen, handleFullSwitch, safeAreaTop } = useFullSwitch()

const { loading, data, page, pageSize, total, reload } = usePagination(
  (page, pageSize) => api_getTimeTradePage({
    page,
    pageSize,
    order: [sorter.value],
    filters: filters.value,
    type: props.type,
    time: props.time
  }),
  {
    initialData: {
      total: 0,
      data: []
    },
    data: (response: any) => response.list,
    middleware: async (context, next) => {
      await next()
      props.updateTimeRef?.refresh()
    }
  }
).onSuccess(res => {
  trackAlovaHook(res, '/FundFlow/WhaleFlow')
})

const tableRef = useTemplateRef<InstanceType<typeof Table>>('table')
const tradePopupRef = useTemplateRef<InstanceType<typeof TradePopup>>('tradePopupRef')

function onReload() {
  tableRef.value?.reload()
}

watch(() => props.time, onReload)

const { whaleFlowMobileColumns: columns, whaleFlowTableColumns: fullScreenColumns } = useColumns(props.type)

const router = useRouter()
const appStore = useAppStore()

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

defineExpose({
  reload: onReload
})
</script>

<template>
  <view
    class="whale-flow-table"
    :class="{ fullscreen: isFullscreen }"
    :style="isFullscreen ? { paddingTop: `${safeAreaTop + 16}rpx` } : undefined"
  >
    <Table
      ref="table"
      v-model:page="page"
      v-model:page-size="pageSize"
      v-model:sorter="sorter"
      class="mt-16rpx"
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

<style scoped lang="less">
.whale-flow-table {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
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
