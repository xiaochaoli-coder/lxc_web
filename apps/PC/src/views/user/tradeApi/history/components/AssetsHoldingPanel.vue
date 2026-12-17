<script setup lang="tsx">
import type { TradeApiFuturesHolding, TradeApiSpotHolding } from '@valulu/api/tradeApi'
import type { TradeType } from '@valulu/api/tradeOrder'
import type { Column } from '@/components/Table'
import { api_getTradeApiHoldingPage } from '@valulu/api/tradeApi'
import { useWatcher } from 'alova/client'
import Table from '@/components/Table'
import { useUserStore } from '@/stores/user.ts'
import { $b } from '@/utils'
import { TRADE_DIALOG_QUOTE_SYMBOL } from '../../components/TradeDialog/config'
import TradeDialog from '../../components/TradeDialog/index.vue'

interface Props {
  credentialId?: string
  /** 1 现货持仓 / 2 合约持仓；与顶部现货|合约筛选同步 */
  tradeType?: TradeType
}

const props = withDefaults(defineProps<Props>(), {
  tradeType: 1
})

const emit = defineEmits<{
  loaded: [payload: { total: number, updatedAt: number }]
}>()

const userStore = useUserStore()
const tradeDialogRef = useTemplateRef<InstanceType<typeof TradeDialog>>('tradeDialog')

const isSpot = computed(() => props.tradeType !== 2)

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
const spotHoldingTotal = ref(0)
const futuresHoldingTotal = ref(0)
const spotPage = ref(1)
const spotPageSize = ref(10)
const futuresPage = ref(1)
const futuresPageSize = ref(10)

const canFetch = computed(() => userStore.isLogin && !!props.credentialId)

const { loading: spotLoading, send: fetchSpotHoldingData } = useWatcher(() => api_getTradeApiHoldingPage({
  spotPage: spotPage.value,
  spotPageSize: spotPageSize.value,
  spotSortField: spotHoldingSorter.value.column,
  spotSortAsc: spotHoldingSorter.value.asc,
  credentialId: props.credentialId ?? null
}), [() => spotPage.value, () => spotPageSize.value, () => spotHoldingSorter.value], {
  immediate: false
}).onSuccess(({ data }: { data: any }) => {
  spotHoldingList.value = data.spotHoldings.list
  spotHoldingTotal.value = data.spotHoldings.total
  if (isSpot.value)
    emit('loaded', { total: spotHoldingTotal.value, updatedAt: Date.now() })
}).onError((error: any) => {
  console.error(error)
  spotHoldingList.value = []
  spotHoldingTotal.value = 0
  if (isSpot.value)
    emit('loaded', { total: 0, updatedAt: Date.now() })
})

const { loading: futuresLoading, send: fetchFuturesHoldingData } = useWatcher(() => api_getTradeApiHoldingPage({
  futuresPage: futuresPage.value,
  futuresPageSize: futuresPageSize.value,
  futuresSortField: futuresHoldingSorter.value.column,
  futuresSortAsc: futuresHoldingSorter.value.asc,
  credentialId: props.credentialId ?? null
}), [() => futuresPage.value, () => futuresPageSize.value, () => futuresHoldingSorter.value], {
  immediate: false
}).onSuccess(({ data }: { data: any }) => {
  futuresHoldingList.value = data.futuresHoldings.list
  futuresHoldingTotal.value = data.futuresHoldings.total
  if (!isSpot.value)
    emit('loaded', { total: futuresHoldingTotal.value, updatedAt: Date.now() })
}).onError((error: any) => {
  console.error(error)
  futuresHoldingList.value = []
  futuresHoldingTotal.value = 0
  if (!isSpot.value)
    emit('loaded', { total: 0, updatedAt: Date.now() })
})

function renderSignedAmount(cellValue: string | number) {
  const compared = $b(cellValue).comparedTo(0)
  if (!compared)
    return <span>{$b(cellValue).toFormat(2, 1)}</span>

  const isProfit = compared > 0
  const display = `${isProfit ? '+' : '-'}${$b(cellValue).abs().toFormat(2, 1)}`
  return (
    <span class={isProfit ? 'color-state-success-500' : 'color-state-error-500'}>
      {display}
    </span>
  )
}

function renderFuturesHoldSide(cellValue: string) {
  if (cellValue === 'long')
    return <span class="color-state-success-500">{$t('user.tradeApiFuturesHoldLong')}</span>
  if (cellValue === 'short')
    return <span class="color-state-error-500">{$t('user.tradeApiFuturesHoldShort')}</span>
  return <span>{cellValue || '--'}</span>
}

const spotHoldingColumns = computed<Column[]>(() => [
  {
    title: $t('common.token'),
    dataIndex: 'coin',
    align: 'left'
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

const futuresHoldingColumns = computed<Column[]>(() => [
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
    render: (row, column, cellValue) => renderSignedAmount(cellValue)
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

function reload() {
  if (!canFetch.value) {
    spotHoldingList.value = []
    futuresHoldingList.value = []
    spotHoldingTotal.value = 0
    futuresHoldingTotal.value = 0
    return
  }

  if (isSpot.value)
    fetchSpotHoldingData()
  else
    fetchFuturesHoldingData()
}

function handleTrade(row: TradeApiSpotHolding | TradeApiFuturesHolding) {
  const defaultMode = isSpot.value ? 'spot' : 'contract'
  const symbol = isSpot.value
    ? (row as TradeApiSpotHolding).coin
        ? `${(row as TradeApiSpotHolding).coin}${TRADE_DIALOG_QUOTE_SYMBOL}`
        : ''
    : (row as TradeApiFuturesHolding).symbol

  tradeDialogRef.value?.open({
    defaultMode,
    symbol
  })
}

watch(
  () => [props.credentialId, props.tradeType] as const,
  () => {
    reload()
  },
  { immediate: true }
)

defineExpose({
  refresh: reload
})
</script>

<template>
  <div class="assets-holding-panel">
    <Table
      v-if="isSpot"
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
        <t-link hover="color" theme="primary" @click="handleTrade(rowData)">
          {{ $t('user.tradeApiTrade') }}
        </t-link>
      </template>
    </Table>

    <Table
      v-else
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
        <t-link hover="color" theme="primary" @click="handleTrade(rowData)">
          {{ $t('user.tradeApiTrade') }}
        </t-link>
      </template>
    </Table>

    <TradeDialog ref="tradeDialog" />
  </div>
</template>
