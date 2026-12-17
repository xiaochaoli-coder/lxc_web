<script setup lang="tsx">
import type {
  TradeApiFuturesHolding,
  TradeApiOperationMarketType,
  TradeApiOperationRecord,
  TradeApiSpotHolding
} from '@valulu/api/tradeApi'
import type { Column } from '@/components/Table'
import {
  api_getTradeApiHoldingPage,
  api_getTradeApiOperationRecordPage
} from '@valulu/api/tradeApi'
import { usePagination, useWatcher } from 'alova/client'
import { useAppStore } from '@/stores/app'
import { renderLongDate } from '@/utils/tableColumnRender'
import {
  resolveTradeApiOperationDirection,
  resolveTradeApiOperationSourceLabel,
  resolveTradeApiOperationStrategyLabel
} from './tradeApiOperationRecordDisplay'

const props = defineProps<{
  activeApiId: string | null
}>()

const emit = defineEmits<{
  (e: 'trade', payload: {
    activeTab: OverviewTab
    row: TradeApiSpotHolding | TradeApiFuturesHolding
  }): void
}>()

type OverviewTab = 'spotHolding' | 'futuresHolding' | 'operation'
const appStore = useAppStore()
const activeTab = ref<OverviewTab>('spotHolding')

const spotHoldingSorter = ref({
  column: 'valueUsdt',
  asc: false
})

const futuresHoldingSorter = ref({
  column: 'unrealizedPL',
  asc: false
})
const spotHoldingList = ref<TradeApiSpotHolding[]>([])
const futuresHoldingList = ref<TradeApiFuturesHolding[]>([])
const operationList = ref<TradeApiOperationRecord[]>([])
const spotHoldingTotal = ref(0)
const futuresHoldingTotal = ref(0)
const spotPage = ref(1)
const spotPageSize = ref(10)
const futuresPage = ref(1)
const futuresPageSize = ref(10)

const { loading: spotLoading, send: fetchSpotHoldingData } = useWatcher(() => api_getTradeApiHoldingPage({
  spotPage: spotPage.value,
  spotPageSize: spotPageSize.value,
  spotSortField: spotHoldingSorter.value.column,
  spotSortAsc: spotHoldingSorter.value.asc,
  credentialId: props.activeApiId
}), [() => spotPage.value, () => spotPageSize.value, () => spotHoldingSorter.value], { immediate: true }).onSuccess(({ data }: { data: any }) => {
  spotHoldingList.value = data.spotHoldings.list
  spotHoldingTotal.value = data.spotHoldings.total
}).onError((error: any) => {
  console.error(error)
  spotHoldingList.value = []
  spotHoldingTotal.value = 0
})

const { loading: futuresLoading, send: fetchFuturesHoldingData } = useWatcher(() => api_getTradeApiHoldingPage({
  futuresPage: futuresPage.value,
  futuresPageSize: futuresPageSize.value,
  futuresSortField: futuresHoldingSorter.value.column,
  futuresSortAsc: futuresHoldingSorter.value.asc,
  credentialId: props.activeApiId
}), [() => futuresPage.value, () => futuresPageSize.value, () => futuresHoldingSorter.value], { immediate: true }).onSuccess(({ data }: { data: any }) => {
  futuresHoldingList.value = data.futuresHoldings.list
  futuresHoldingTotal.value = data.futuresHoldings.total
}).onError((error: any) => {
  console.error(error)
  futuresHoldingList.value = []
  futuresHoldingTotal.value = 0
})

const { loading: operationLoading, send: fetchOperationData, page, pageSize, total } = usePagination((page, pageSize) => api_getTradeApiOperationRecordPage({
  credentialId: props.activeApiId,
  page,
  pageSize
}), {
  immediate: false,
  initialData: {
    total: 0,
    data: []
  },
  data: (response: { list: TradeApiOperationRecord[] }) => response.list
}).onSuccess(({ data }: { data: any }) => {
  operationList.value = data.list
})

watch(activeTab, () => {
  if (activeTab.value === 'spotHolding') {
    fetchSpotHoldingData()
  } else if (activeTab.value === 'futuresHolding') {
    fetchFuturesHoldingData()
  } else if (activeTab.value === 'operation') {
    fetchOperationData()
  }
})

function renderOperationMarketType(cellValue: TradeApiOperationMarketType) {
  return cellValue === 1 ? $t('common.spot') : $t('common.futures')
}

function getOperationDisplayLabels() {
  return {
    buy: $t('mock.buy'),
    sell: $t('mock.sell'),
    openLong: $t('user.tradeDialogOpenLong'),
    openShort: $t('user.tradeDialogOpenShort'),
    closeLong: $t('user.tradeDialogCloseLong'),
    closeShort: $t('user.tradeDialogCloseShort'),
    normal: $t('user.tradeApiStrategyNormal'),
    tpsl: $t('user.tradeApiStrategyTpsl'),
    trigger: $t('user.tradeApiStrategyTrigger'),
    trailing: $t('user.tradeApiStrategyTrailing'),
    platform: $t('user.tradeApiOrderSourcePlatform'),
    api: $t('user.tradeApiOrderSourceApi'),
    web: $t('user.tradeApiOrderSourceWeb'),
    app: $t('user.tradeApiOrderSourceApp'),
    system: $t('user.tradeApiOrderSourceSystem'),
    tpsl: $t('user.tradeApiStrategyTpsl'),
    flashClose: '闪电平仓',
    reverse: '反手',
    unknown: $t('user.unknown')
  }
}

function renderOperationSide(row: TradeApiOperationRecord) {
  const direction = resolveTradeApiOperationDirection(row, getOperationDisplayLabels())
  const className = direction.tone === 'buy'
    ? 'color-state-success-500'
    : direction.tone === 'sell'
      ? 'color-state-error-500'
      : ''

  return <span class={`${className}`}>{direction.label}</span>
}

function renderOperationStrategyType(row: TradeApiOperationRecord) {
  return resolveTradeApiOperationStrategyLabel(row.strategyType, getOperationDisplayLabels())
}

function renderOperationSource(row: TradeApiOperationRecord) {
  return resolveTradeApiOperationSourceLabel(row.orderSource, getOperationDisplayLabels())
}

function renderNullableCell(cellValue?: string | null) {
  return cellValue || '--'
}

function renderOperationFee(cellValue?: string | null) {
  if (!cellValue)
    return '--'

  return renderOperationAmount(cellValue)
}

function renderOperationAmount(cellValue: string) {
  if (!cellValue)
    return '--'

  return $b(cellValue).abs().toFormat(2, 1)
}

function renderCurrencyCell(row: TradeApiSpotHolding) {
  return (
    <div class="flex items-center gap-8px">
      <span>{row.coin}</span>
    </div>
  )
}

function renderTodayPnl(cellValue: string | number) {
  const compared = $b(cellValue).comparedTo(0)
  if (!compared) {
    return <span>{$b(cellValue).toFormat(2, 1)}</span>
  }
  const isProfit = compared > 0
  const display = `${isProfit ? '+' : '-'}${$b(cellValue).abs().toFormat(2, 1)}`
  return (
    <span class={isProfit ? 'color-state-success-500' : 'color-state-error-500'}>
      {display}
    </span>
  )
}

function renderFuturesHoldSide(cellValue: string) {
  if (cellValue === 'long') {
    return <span class="color-state-success-500">{$t('user.tradeApiFuturesHoldLong')}</span>
  }
  if (cellValue === 'short') {
    return <span class="color-state-error-500">{$t('user.tradeApiFuturesHoldShort')}</span>
  }
  return <span>{cellValue || '--'}</span>
}

function handleOperation(row: any) {
  emit('trade', {
    activeTab: activeTab.value,
    row
  })
}

const spotHoldingColumns = computed<Array<Column>>(() => [
  {
    title: $t('common.token'),
    dataIndex: 'coin',
    align: 'left',
    render: row => renderCurrencyCell(row)
  },
  {
    title: $t('user.tradeApiHoldingAmount'),
    dataIndex: 'total',
    align: 'right',
    render: (row, column, cellValue) => $b(cellValue).toFormat()
  },
  {
    title: $t('user.tradeApiHoldingValueUsdt'),
    dataIndex: 'valueUsdt',
    align: 'right',
    sort: true,
    render: (row, column, cellValue) => `$${$b(cellValue).toPrice({ ellipsis: false, validNumber: 8 })}`
  },
  // {
  //   title: $t('user.tradeApiTodayPnlUsdt'),
  //   dataIndex: 'todayPnlUsdt',
  //   align: 'right',
  //   render: (row, column, cellValue) => renderTodayPnl(cellValue)
  // },
  {
    title: $t('user.tradeApiAvailableAmount'),
    dataIndex: 'available',
    align: 'right',
    render: (row, column, cellValue) => $b(cellValue).toFormat()
  },
  {
    title: $t('user.tradeApiFrozenAmount'),
    dataIndex: 'frozen',
    align: 'right',
    render: (row, column, cellValue) => $b(cellValue).toFormat()
  },
  {
    title: $t('user.tradeApiOperation'),
    slot: 'operation',
    align: 'right'
  }
])

const futuresHoldingColumns = computed<Array<Column>>(() => [
  {
    title: $t('mock.pair'),
    dataIndex: 'symbol',
    align: 'left'
  },
  {
    title: $t('user.tradeApiFuturesHoldSide'),
    dataIndex: 'holdSide',
    align: 'left',
    render: (row, column, cellValue) => renderFuturesHoldSide(cellValue)
  },
  {
    title: $t('user.tradeApiHoldingAmount'),
    dataIndex: 'total',
    align: 'right',
    render: (row, column, cellValue) => $b(cellValue).toFormat(4)
  },
  {
    title: $t('user.tradeApiFuturesCloseableAmount'),
    dataIndex: 'available',
    align: 'right',
    render: (row, column, cellValue) => $b(cellValue).toFormat(4)
  },
  {
    title: $t('user.tradeApiFuturesUnrealizedPL'),
    dataIndex: 'unrealizedPL',
    sort: true,
    align: 'right',
    render: (row, column, cellValue) => renderTodayPnl(cellValue)
  },
  {
    title: $t('common.markPrice'),
    dataIndex: 'markPrice',
    align: 'right',
    render: (row, column, cellValue) => $b(cellValue).toPrice({ ellipsis: false, validNumber: 2 })
  },
  {
    title: $t('user.tradeApiFuturesLiquidationPrice'),
    dataIndex: 'liquidationPrice',
    align: 'right',
    render: (row, column, cellValue) => cellValue
      ? $b(cellValue).toPrice({ ellipsis: false, validNumber: 2 })
      : '--'
  },
  {
    title: $t('user.tradeApiFuturesLeverage'),
    dataIndex: 'leverage',
    align: 'right'
  },
  {
    title: $t('user.tradeApiFuturesMarginCoin'),
    dataIndex: 'marginCoin',
    align: 'left'
  },
  {
    title: $t('user.tradeApiFuturesCredentialLabel'),
    dataIndex: 'credentialLabel',
    align: 'left'
  },
  {
    title: $t('user.tradeApiOperation'),
    slot: 'operation',
    align: 'right'
  }
])
const operationColumns = computed<Array<Column>>(() => [
  {
    title: $t('common.type'),
    dataIndex: 'type',
    align: 'left',
    render: (row, column, cellValue: TradeApiOperationMarketType) => renderOperationMarketType(cellValue)
  },
  {
    title: $t('mock.pair'),
    dataIndex: 'symbol',
    align: 'left'
  },
  {
    title: $t('mock.side'),
    dataIndex: 'side',
    align: 'left',
    render: (row: TradeApiOperationRecord) => renderOperationSide(row)
  },
  {
    title: $t('user.tradeApiStrategyType'),
    dataIndex: 'strategyType',
    align: 'left',
    render: (row: TradeApiOperationRecord) => renderOperationStrategyType(row)
  },
  {
    title: $t('common.source'),
    dataIndex: 'orderSource',
    align: 'left',
    render: (row: TradeApiOperationRecord) => renderOperationSource(row)
  },
  {
    title: $t('mock.filledPrice'),
    dataIndex: 'fillPrice',
    align: 'right',
    render: (row, column, cellValue: string) => $b(cellValue).toFormat()
  },
  {
    title: $t('mock.filledAmount'),
    dataIndex: 'fillSize',
    align: 'right',
    render: (row, column, cellValue: string) => $b(cellValue).toFormat()
  },
  {
    title: $t('mock.filledTotal'),
    dataIndex: 'fillAmount',
    align: 'right',
    render: (row, column, cellValue: string) => renderOperationAmount(cellValue)
  },
  {
    title: $t('user.tradeApiOpFee'),
    dataIndex: 'fee',
    align: 'right',
    render: (row, column, cellValue: string | null) => renderOperationFee(cellValue)
  },
  {
    title: $t('user.tradeApiOpFeeCurrency'),
    dataIndex: 'feeCurrency',
    align: 'left',
    render: (row, column, cellValue: string | null) => renderNullableCell(cellValue)
  },
  {
    title: $t('mock.filledTime'),
    dataIndex: 'fillTime',
    align: 'left',
    render: (row, column, cellValue: string, index: number) => renderLongDate(row, column, Number(cellValue), index)
  },
  {
    title: $t('user.tradeApiFuturesCredentialLabel'),
    dataIndex: 'credentialLabel',
    align: 'left',
    render: (row, column, cellValue: string | null) => renderNullableCell(cellValue)
  }
])

watch(() => props.activeApiId, () => {
  if (activeTab.value === 'spotHolding') {
    fetchSpotHoldingData()
  } else if (activeTab.value === 'futuresHolding') {
    fetchFuturesHoldingData()
  } else if (activeTab.value === 'operation') {
    fetchOperationData()
  }
})
</script>

<template>
  <v-card
    :no-border="false"
    font="text-body-1b"
    :background-color="appStore.semanticColor.bg['000']"
    class="overview-table-card"
  >
    <t-tabs v-model="activeTab" class="overview-table-tabs">
      <t-tab-panel value="spotHolding">
        <template #label>
          <span class="text-body-1b color-text-950">{{ $t('user.tradeApiSpotHoldingCurrencies') }}</span>
        </template>
      </t-tab-panel>
      <t-tab-panel value="futuresHolding">
        <template #label>
          <span class="text-body-1b color-text-950">{{ $t('user.tradeApiFuturesHoldingCurrencies') }}</span>
        </template>
      </t-tab-panel>
      <t-tab-panel value="operation">
        <template #label>
          <span class="text-body-1b color-text-950">{{ $t('user.tradeApiOperationRecords') }}</span>
        </template>
      </t-tab-panel>
    </t-tabs>
    <div class="overview-table-body mt-16px">
      <template v-if="activeTab === 'spotHolding'">
        <v-table
          v-model:page="spotPage"
          v-model:page-size="spotPageSize"
          v-model:sorter="spotHoldingSorter"
          :total="spotHoldingTotal"
          :data="spotHoldingList"
          :columns="spotHoldingColumns"
          :loading="spotLoading"
          size="small"
          data-key="coin"
          stripe
        >
          <template #body.operation="{ rowData }">
            <t-link hover="color" theme="primary" @click="handleOperation(rowData)">
              {{ $t('user.tradeApiTrade') }}
            </t-link>
          </template>
        </v-table>
      </template>
      <template v-if="activeTab === 'futuresHolding'">
        <v-table
          v-model:page="futuresPage"
          v-model:page-size="futuresPageSize"
          v-model:sorter="futuresHoldingSorter"
          :total="futuresHoldingTotal"
          :data="futuresHoldingList"
          :columns="futuresHoldingColumns"
          :loading="futuresLoading"
          size="small"
          data-key="symbol"
          stripe
        >
          <template #body.operation="{ rowData }">
            <t-link hover="color" theme="primary" @click="handleOperation(rowData)">
              {{ $t('user.tradeApiTrade') }}
            </t-link>
          </template>
        </v-table>
      </template>
      <template v-if="activeTab === 'operation'">
        <v-table
          v-model:page="page"
          v-model:page-size="pageSize"
          :total="total"
          :data="operationList"
          :columns="operationColumns"
          :loading="operationLoading"
          size="small"
          data-key="id"
          stripe
        />
      </template>
    </div>
  </v-card>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

.overview-table-card {
  :deep(.v-card__body) {
    padding-top: 0;
  }
}

.overview-table-tabs {
  :deep(.t-tabs__header) {
    margin-bottom: 0;
  }
  :deep(.t-tabs__nav-item.t-is-active) {
    .text-body-1b();
    color: var(--v-text-brand-1);
  }
}
</style>
