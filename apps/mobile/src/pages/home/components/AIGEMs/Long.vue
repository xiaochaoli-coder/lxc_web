<script setup lang="tsx">
import type { Column } from '@/components/Table'
import { api_getChangeCoinPage, api_getChangeCoinUpdateTime } from '@valulu/api/chance'
import { guideLong } from '@valulu/guide'
import { mockIcon } from '@valulu/mock'
import { usePagination } from 'alova/client'
import dayjs from 'dayjs'
import AIScore from '@/components/AIScore'
import SvgIcon from '@/components/SvgIcon'
import { Table } from '@/components/Table'
import { UniText } from '@/components/TsxHelper'
import UpdateTime from '@/components/UpdateTime'
import { useFullSwitch } from '@/hooks/useFullSwitch'
import { useGuide } from '@/hooks/useGuide'
import { useAppStore } from '@/stores/app'
import { $b, $t } from '@/utils'
import { trackAlovaHook } from '@/utils/analytics'
import {
  renderDate,
  renderGainPercentChange,
  renderLossPercentChange,
  renderNumber,
  renderPercent,
  renderPrice,
  renderSymbol
} from '@/utils/tableColumnRender'
import CardList from './components/CardList/index.vue'
import { RiskExpand } from './components/Expand'

const tableRef = ref()

const sorter = ref({
  column: 'date',
  asc: false
})

const pushTime = ref(0)
provide('pushTime', pushTime)
const updateTimeRef = useTemplateRef<InstanceType<typeof UpdateTime>>('updateTime')
const { isFullscreen, handleFullSwitch, safeAreaTop } = useFullSwitch()

const {
  loading,
  data,
  page,
  pageSize,
  pageCount,
  total,
  send,
  reload
} = usePagination((page, pageSize) => api_getChangeCoinPage({
  page,
  pageSize,
  order: [sorter.value],
  marketCap: true,
  circulationRate: true
}), {
  initialData: {
    total: 0,
    data: []
  },
  data: (response: any) => response.list,
  middleware: async (context, next) => {
    next()
    pushTime.value = await api_getChangeCoinUpdateTime({ chanceCoinType: 1 })
    updateTimeRef.value?.refresh()
  }
}).onSuccess(res => {
  trackAlovaHook(res, '/AIGEMs/AILongShort/Long')
})

async function refreshFn() {
  return (await api_getChangeCoinUpdateTime({ chanceCoinType: 1 }))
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
    title: $t('common.markTime'),
    dataIndex: 'date',
    align: 'right',
    sort: true,
    render: renderDate
  },
  {
    title: `${$t('common.markPrice')}($)`,
    dataIndex: 'oldPrice',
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
    title: $t('common.drawdown'),
    dataIndex: 'decline',
    align: 'right',
    sort: true,
    render: renderLossPercentChange
  },
  // {
  //   title: $t('common.bullishSentiment'),
  //   dataIndex: 'bullishRatio',
  //   align: 'right',
  //   render: renderGainPercentTimes100Change
  // },
  {
    title: $t('common.AIScore'),
    dataIndex: 'total_score',
    align: 'right',
    sort: true,
    slot: 'AIScore'
  },
  {
    title: $t('common.scoreChange'),
    dataIndex: 'beforeScore',
    align: 'right',
    render: (data, column, value, index) => {
      const result = data.score - value
      switch ($b(result).comparedTo(0)) {
        case 1:
          return <UniText class="color-state-success-500">{`+${result}`}</UniText>
        case -1:
          return <UniText class="color-state-error-500">{result}</UniText>
        default:
          return result
      }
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
    title: $t('common.circulationRate'),
    dataIndex: 'circulationRate',
    align: 'right',
    sort: true,
    render: renderPercent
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
      tab: 'Long'
    }
  })
}

const { openGuide } = useGuide()

function handleGuide() {
  openGuide(guideLong)
}

function rowClassName(row: any, index: number) {
  if (pushTime.value !== row.date) return ''
  const diffInMinutes = dayjs(pushTime.value).diff(dayjs(), 'day')
  if (diffInMinutes <= 1 && row.icon !== mockIcon) {
    return 'mark-new'
  } else {
    return ''
  }
}
</script>

<template>
  <view class="long" :class="{ fullscreen: isFullscreen }">
    <view v-show="!isFullscreen" class="operator flex flex-col gap-20rpx mb-24rpx">
      <view class="operater-gate">
        <view class="text-caption-1 cursor-pointer color-text-brand-1" @click="router.push('/pages/tour/index?type=long')">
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
          type="long"
          data-key="id"
          padding-bottom="var(--tabbar-height)"
          @reload="reload"
        />
      </template>
      <template v-else>
        <view class="h-full p-16rpx" :style="{ paddingTop: `${safeAreaTop + 32}rpx` }">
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
            <template #body.AIScore="{ rowData }">
              <AIScore :score="rowData.score" :level="rowData.grade" />
            </template>
            <template #expand="{ rowData }">
              <RiskExpand :data="rowData" />
            </template>
          </Table>
        </view>
      </template>
    </view>
  </view>
</template>

<style scoped lang="less">
.long {
  height: 100%;
  display: flex;
  flex-direction: column;

  &.fullscreen {
    width: 100vw;
    height: 100vh;
    position: fixed;
    top: 0;
    left: 0;
    z-index: 9999;
    background: var(--v-bg-000);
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
