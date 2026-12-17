<script setup lang="tsx">
import type { Column } from '@/components/Table'
import { api_getFundsMovementPage, api_getFundsMovementUpdate } from '@valulu/api/chance'
import { CapitalFlow } from '@valulu/enums'
import { guideLongInflowAlert } from '@valulu/guide'
import { mockIcon } from '@valulu/mock'
import { usePagination } from 'alova/client'
import dayjs from 'dayjs'
import SvgIcon from '@/components/SvgIcon'
import { Table } from '@/components/Table'
import {
  RenderPercentChange
} from '@/components/TableColumnRender'
import { UniView } from '@/components/TsxHelper'
import UpdateTime from '@/components/UpdateTime'
import { useFullSwitch } from '@/hooks/useFullSwitch'
import { useGuide } from '@/hooks/useGuide'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'
import { trackAlovaHook } from '@/utils/analytics'
import {
  renderGainPercentChange,
  renderLossPercentChange,
  renderNumber,
  renderPrice,
  renderShortDate,
  renderSymbol
} from '@/utils/tableColumnRender'
import CardList from './components/CardList/index.vue'
import AlertExpand from './components/Expand/AlertExpand.vue'

const tableRef = ref()

const sorter = ref({
  column: 'endTime',
  asc: false
})
const pushTime = ref(0)
provide('pushTime', pushTime)
const updateTimeRef = useTemplateRef<InstanceType<typeof UpdateTime>>('updateTime')
const { isFullscreen, handleFullSwitch, safeAreaTop } = useFullSwitch()

const tradeType = ref(void 0)

const tradeTypes: Array<{
  label: string
  value: CapitalFlow | undefined
}> = [
  {
    label: $t('common.all'),
    value: void 0
  },
  {
    label: $t('common.spot'),
    value: CapitalFlow.SPOT_AGGREGATION
  },
  {
    label: $t('common.futures'),
    value: CapitalFlow.FUTURES_AGGREGATION
  }
]

const { loading, data, page, pageSize, pageCount, total, send, reload } = usePagination(
  (page, pageSize) =>
    api_getFundsMovementPage({
      page,
      pageSize,
      order: [sorter.value],
      tradeType: tradeType.value
    }),
  {
    initialData: {
      total: 0,
      data: []
    },
    data: (response: any) => response.list,
    middleware: async (context, next) => {
      next()
      pushTime.value = (await api_getFundsMovementUpdate()).pushTime
      updateTimeRef.value?.refresh()
    }
  }
).onSuccess(res => {
  trackAlovaHook(res, '/AIGEMs/AILongShort/LongInflowAlert')
})

async function refreshFn() {
  return (await api_getFundsMovementUpdate()).updateTime
}

const columns: Array<Column> = [
  // {
  //   type: 'index',
  //   title: '#',
  //   render: (data, column, value, index) => index + 1
  // },
  {
    title: $t('common.token'),
    dataIndex: 'symbol',
    render: renderSymbol,
    fixed: 'left'
  },
  {
    title: `${$t('common.price')}($)`,
    dataIndex: 'price',
    align: 'right',
    render: renderPrice
  },
  {
    title: $t('common.initialAlertTime'),
    tip: $t('common.initialAlertTimeTip'),
    dataIndex: 'beginTime',
    align: 'right',
    sort: true,
    render: renderShortDate
  },
  {
    title: $t('common.latestAlertTime'),
    tip: $t('common.latestAlertTimeTip'),
    dataIndex: 'endTime',
    align: 'right',
    sort: true,
    render: renderShortDate
  },
  {
    title: `${$t('common.markPrice')}($)`,
    dataIndex: 'beginPrice',
    align: 'right',
    render: renderPrice
  },
  {
    title: $t('common.maxGain'),
    dataIndex: 'gains',
    align: 'right',
    sort: true,
    render: renderGainPercentChange
  },
  {
    title: $t('common.maxLoss'),
    dataIndex: 'decline',
    align: 'right',
    sort: true,
    render: renderLossPercentChange
  },
  {
    title: $t('common.bullishSentiment'),
    dataIndex: 'bullishRatio',
    align: 'right',
    render: (data, column, value, index) => {
      if (!Number(value) && value !== 0) return '--'
      const result = value * 100
      const type = result >= 50 ? 'gain' : 'loss'
      return <RenderPercentChange percent={result} type={type} />
    }
  },
  {
    title: $t('common.type'),
    dataIndex: 'tradeType',
    align: 'right',
    slot: 'tradeType',
    render: (row, column, cellValue, index) => {
      return <UniView class="p-r-24rpx">{cellValue === 1 ? $t('common.spot') : cellValue === 2 ? $t('common.futures') : cellValue}</UniView>
    }
  },
  {
    title: $t('common.marketCap'),
    dataIndex: 'marketCap',
    align: 'right',
    sort: true,
    render: renderNumber
  },
  {
    title: $t('common.intradayAlertFrequency'),
    dataIndex: 'number24h',
    align: 'right',
    sort: true
  },
  {
    title: $t('common.multiDayAlertFrequency'),
    dataIndex: 'numberNot24h',
    align: 'right',
    sort: true
  },
  {
    type: 'expand',
    fixed: 'right'
  }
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

function handleToAITrackingHistory() {
  router.push({
    path: '/pages/AITrackingHistory/index',
    query: {
      tab: 'LongInflowAlert'
    }
  })
}

const { openGuide } = useGuide()

function handleGuide() {
  openGuide(guideLongInflowAlert)
}

function rowClassName(row: any, index: number) {
  if (pushTime.value !== row.updateTime) return ''
  const diffInMinutes = dayjs(pushTime.value).diff(dayjs(), 'day')
  if (diffInMinutes <= 1 && row.icon !== mockIcon) {
    return 'mark-new'
  } else {
    return ''
  }
}
</script>

<template>
  <view class="long-inflow-alert">
    <view v-show="!isFullscreen" class="operator flex flex-col gap-20rpx mb-24rpx">
      <view class="operater-gate">
        <view class="text-caption-1 cursor-pointer color-text-brand-1" @click="router.push('/pages/tour/index?type=rank')">
          {{ $t('AIGEMs.illustratedGuide') }}
        </view>
        <view class="flex items-center gap-32rpx">
          <SvgIcon icon="InformationCircle" size="48rpx" :color="appStore.semanticColor.icon['950']" @click="handleGuide" />
          <SvgIcon icon="CircleClock" size="48rpx" :color="appStore.semanticColor.icon['950']" @click="handleToAITrackingHistory" />
          <SvgIcon icon="FullSwitch" size="48rpx" :color="appStore.semanticColor.icon['950']" @click="handleFullSwitch" />
        </view>
      </view>
      <view class="operater-time flex items-center justify-end">
        <UpdateTime ref="updateTime" :refresh-fn="refreshFn" auto @reload="reload" />
      </view>
    </view>
    <view class="flex-1 overflow-hidden">
      <template v-if="!isFullscreen">
        <CardList
          v-model:page="page"
          v-model:page-size="pageSize"
          :data="data"
          :loading="loading"
          :total="total"
          type="longInflowAlert"
          data-key="id"
          padding-bottom="var(--tabbar-height)"
          @reload="reload"
        />
      </template>
      <template v-else>
        <view class="full-screen-table-container h-full p-16rpx" :class="{ fullscreen: isFullscreen }" :style="{ paddingTop: `${safeAreaTop + 32}rpx` }">
          <view class="flex justify-end items-center pr-32rpx mb-16rpx">
            <SvgIcon icon="FullSwitch" size="48rpx" :color="appStore.semanticColor.icon['500']" @click="handleFullSwitch" />
          </view>
          <Table
            ref="tableRef"
            v-model:page="page"
            v-model:page-size="pageSize"
            v-model:sorter="sorter"
            :data
            :columns
            :total
            :loading
            :row-class-name="rowClassName"
            data-key="id"
            expand-height="660"
            padding-bottom="var(--tabbar-height)"
            @row-click="onRowClick"
            @reload="reload"
          >
            <template #head.tradeType>
              <v-select-popup v-model="tradeType" :options="tradeTypes" @update:model-value="() => tableRef?.reload()">
                <template #activator="{ props: activatorProps, option }">
                  <view class="flex justify-end items-center gap-8rpx" v-bind="activatorProps">
                    {{ option?.label || $t('common.all') }}
                    <v-svg-icon icon="Down" size="16" :color="option?.value ? appStore.semanticColor.icon['brand-1'] : appStore.semanticColor.icon['400']" />
                  </view>
                </template>
              </v-select-popup>
            </template>
            <template #expand="{ rowData }">
              <AlertExpand :data="rowData" />
            </template>
          </Table>
        </view>
      </template>
    </view>
  </view>
</template>

<style scoped lang="less">
.long-inflow-alert {
  height: 100%;
  display: flex;
  flex-direction: column;
  .full-screen-table-container {
    &.fullscreen {
      width: 100vw;
      height: 100vh;
      position: fixed;
      top: 0;
      left: 0;
      z-index: 9999;
      background: var(--v-bg-000);
    }
  }
  .operator {
    .operater-gate {
      height: 80rpx;
      display: flex;
      align-items: center;
      justify-content: space-between;
      //border-bottom: 2rpx solid var(--v-border-200);
      gap: 32rpx;
    }
    .operater-filter {
      .full-switch {
        width: 72rpx;
        height: 72rpx;
        padding: 0rpx 12rpx;
        border: 2rpx solid var(--v-border-200);
        display: flex;
        align-items: center;
        justify-content: center;
      }
    }
  }

  .table {
    height: 100%;

    :deep(.base-table) {
      .base-table_head_tr_th,
      .base-table_body_tr_td {
        padding: 24rpx 16rpx;
      }

      .base-table_body_tr_td.sort {
        padding-right: 48rpx;
      }

      .base-table_head_tr_th:first-child,
      .base-table_body_tr_td:first-child {
        padding-left: 16rpx;
      }

      .base-table_head_tr_th:last-child,
      .base-table_body_tr_td:last-child {
        padding-right: 16rpx;
      }
    }

    :deep(.render-symbol) {
      .alpha {
        margin-left: -16rpx;
      }
    }
  }

  :deep(.mark-new) {
    margin: 0 -16rpx;
    .base-table_body_tr_td {
      background: linear-gradient(var(--v-bg-000) 2rpx, var(--v-state-brand-1-75) 3rpx);
    }
  }
}
</style>
