<script setup lang="ts">
import type { Column } from '@/components/Table'
import type { Time } from '@/components/TimeSelectPopup'
import { api_getCoinExchangeFlowPage, api_getCoinExchangeFlowPageTime, api_getCoinExchangeUpdateDate } from '@valulu/api/analysis'
import { UserRole } from '@valulu/enums'
import { mockTokenFlow } from '@valulu/mock'
import { usePagination, useRequest } from 'alova/client'
import SvgIcon from '@/components/SvgIcon'
import Table from '@/components/Table'
import TradePopup from '@/components/TradePopup'
import UpdateTime from '@/components/UpdateTime'
import { useFullSwitch } from '@/hooks/useFullSwitch'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { trackAlovaHook } from '@/utils/analytics'
import {
  renderNumber,
  renderNumberChange,
  renderPercentTimes100Change,
  renderSymbol
} from '@/utils/tableColumnRender'
import TimeSelect from './TimeSelect.vue'

const userStore = useUserStore()

const queryParams = reactive<{
  time?: string
  vsTokenId?: string
}>({
  time: void 0,
  vsTokenId: void 0
})

const DEFAULT_TIME: Time = [UserRole.ANONYMOUS, UserRole.REGULAR].includes(userStore.userRole) ? 'H1' : 'H12'
const { data: times } = useRequest(api_getCoinExchangeFlowPageTime).onSuccess(() => {
  queryParams.time = times.value.find((v: string) => v === DEFAULT_TIME) || times.value[0]
})

const sorter = ref({
  column: 'inFlowValue',
  asc: false
})

const updateTimeRef = useTemplateRef<InstanceType<typeof UpdateTime>>('updateTime')

const { loading, data, page, pageSize, pageCount, total, send, reload } = usePagination(
  (page, pageSize) =>
    api_getCoinExchangeFlowPage({
      page,
      pageSize,
      order: [sorter.value],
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
).onSuccess(res => {
  trackAlovaHook(res, '/OnChain/TokenFlow')
})

loading.value = true

watch(queryParams, onReload, {
  deep: true
})

async function refreshFn() {
  try {
    return await api_getCoinExchangeUpdateDate({
      timeParticleEnum: queryParams.time
    })
  } catch (err) {
    console.error(err)
    throw err
  }
}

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
    title: $t('common.token'),
    dataIndex: 'symbol',
    render: renderSymbol,
    canHide: true,
    slot: 'symbol',
    fixed: 'left'
  },
  {
    title: `${$t('common.netInflow')}($)`,
    dataIndex: 'inFlowValue',
    align: 'right',
    sort: true,
    render: renderNumberChange
  },
  {
    title: $t('common.netInflowChange'),
    dataIndex: 'inFlowValueChange',
    align: 'right',
    sort: true,
    render: renderPercentTimes100Change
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
    title: $t('common.token'),
    dataIndex: 'symbol',
    render: renderSymbol,
    slot: 'symbol',
    fixed: 'left'
  },
  {
    title: `${$t('common.netInflow')}($)`,
    dataIndex: 'inFlowValue',
    align: 'right',
    sort: true,
    render: renderNumberChange
  },
  {
    title: $t('common.netInflowChange'),
    dataIndex: 'inFlowValueChange',
    align: 'right',
    sort: true,
    render: renderPercentTimes100Change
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
    class="token-flow"
    :class="{ fullscreen: isFullscreen }"
    :style="isFullscreen ? { paddingTop: `${safeAreaTop + 16}rpx` } : undefined"
  >
    <TimeSelect v-show="!isFullscreen" v-model="queryParams.time" :options="times" />
    <UpdateTime
      v-show="!isFullscreen"
      ref="updateTime"
      class="mt-16rpx"
      :refresh-fn="refreshFn"
      :track-api="api_getCoinExchangeFlowPage"
      auto
      @reload="onReload"
    />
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
      :mock="mockTokenFlow"
      data-key="keyword"
      padding-bottom="var(--tabbar-height)"
      @row-click="onRowClick"
      @reload="reload"
    >
      <template #head.symbol="{ title }">
        <SvgIcon icon="FullSwitch" size="48rpx" :color="appStore.semanticColor.icon['950']" @click="handleFullSwitch" />
        {{ title }}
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
.token-flow {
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
