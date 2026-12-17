<script setup lang="tsx">
import type { FuturesHistoryPositionItem, TradeApiOverviewPageResult } from '@valulu/api/tradeApi'
import type { SelectProps } from 'tdesign-vue-next'
import type { Column } from '@/components/Table'
import { api_getFuturesHistoryPositions, api_getTradeApiList } from '@valulu/api/tradeApi'
import { useRequest } from 'alova/client'
import Table from '@/components/Table'
import { useUserStore } from '@/stores/user.ts'
import { $b } from '@/utils'
import { renderLongDate } from '@/utils/tableColumnRender'
import { TRADE_DIALOG_EXCHANGE } from '../../components/TradeDialog/config'
import {
  normalizeTradeCredentialFilterOptions,
  resolveTradeCredentialFilterSelection
} from './tradeCredentialFilterOptions'

interface Props {
  vsTokenId?: number | string
  credentialId?: string
  /** 为 false 时不请求并展示空状态（如顶部筛选为现货） */
  enabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  enabled: true
})

const emit = defineEmits<{
  loaded: [payload: { total: number, updatedAt: number }]
}>()

const userStore = useUserStore()
const credentialList = ref<TradeApiOverviewPageResult[]>([])
const list = ref<FuturesHistoryPositionItem[]>([])
const loading = ref(false)

const queryParams = reactive({
  credentialId: props.credentialId ?? ''
})

const isCredentialExternal = computed(() => props.credentialId !== undefined)
const hasVsTokenIdFilter = computed(() => props.vsTokenId != null && props.vsTokenId !== '')

const credentialOptions = computed<SelectProps['options']>(() =>
  normalizeTradeCredentialFilterOptions(credentialList.value, {
    includeOther: false
  })
)

const canFetch = computed(() =>
  props.enabled
  && userStore.isLogin
  && !!queryParams.credentialId
)

watch(
  () => props.credentialId,
  credentialId => {
    if (credentialId === undefined)
      return
    queryParams.credentialId = credentialId
  }
)

function renderHoldSide(cellValue: FuturesHistoryPositionItem['holdSide']) {
  if (cellValue === 'long')
    return <span class="color-state-success-500">{$t('user.tradeApiFuturesHoldLong')}</span>
  if (cellValue === 'short')
    return <span class="color-state-error-500">{$t('user.tradeApiFuturesHoldShort')}</span>
  return <span>--</span>
}

function renderMarginMode(cellValue: FuturesHistoryPositionItem['marginMode']) {
  if (cellValue === 'crossed')
    return $t('user.tradeDialogMarginCross')
  if (cellValue === 'isolated')
    return $t('user.tradeDialogMarginIsolated')
  return '--'
}

function renderSignedAmount(cellValue?: string | null) {
  if (cellValue == null || cellValue === '')
    return '--'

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

function renderPrice(cellValue?: string | null) {
  if (!cellValue)
    return '--'
  return $b(cellValue).toPrice({ ellipsis: false, validNumber: 8 })
}

function renderAmount(cellValue?: string | null) {
  if (!cellValue)
    return '--'
  return $b(cellValue).toFormat()
}

function renderFee(cellValue?: string | null) {
  if (cellValue == null || cellValue === '')
    return '--'
  return $b(cellValue).toFormat(4, 1)
}

const columns = computed<Column[]>(() => [
  {
    title: $t('mock.pair'),
    dataIndex: 'symbol',
    align: 'left',
    minWidth: 120
  },
  {
    title: $t('user.tradeApiFuturesHoldSide'),
    dataIndex: 'holdSide',
    align: 'left',
    width: 80,
    render: (row, column, cellValue) => renderHoldSide(cellValue)
  },
  {
    title: $t('token.historyPositionMarginMode'),
    dataIndex: 'marginMode',
    align: 'left',
    width: 88,
    render: (row, column, cellValue) => renderMarginMode(cellValue)
  },
  {
    title: $t('token.historyPositionOpenAvgPrice'),
    dataIndex: 'openAvgPrice',
    align: 'right',
    minWidth: 110,
    render: (row, column, cellValue) => renderPrice(cellValue)
  },
  {
    title: $t('token.historyPositionCloseAvgPrice'),
    dataIndex: 'closeAvgPrice',
    align: 'right',
    minWidth: 110,
    render: (row, column, cellValue) => renderPrice(cellValue)
  },
  {
    title: $t('token.historyPositionOpenTotal'),
    dataIndex: 'openTotalPos',
    align: 'right',
    minWidth: 100,
    render: (row, column, cellValue) => renderAmount(cellValue)
  },
  {
    title: $t('token.historyPositionCloseTotal'),
    dataIndex: 'closeTotalPos',
    align: 'right',
    minWidth: 100,
    render: (row, column, cellValue) => renderAmount(cellValue)
  },
  {
    title: $t('token.contractPositionRealizedPnl'),
    dataIndex: 'realizedPnl',
    align: 'right',
    minWidth: 110,
    render: (row, column, cellValue) => renderSignedAmount(cellValue)
  },
  {
    title: $t('token.historyPositionNetProfit'),
    dataIndex: 'netProfit',
    align: 'right',
    minWidth: 110,
    render: (row, column, cellValue) => renderSignedAmount(cellValue)
  },
  {
    title: $t('token.historyPositionFunding'),
    dataIndex: 'totalFunding',
    align: 'right',
    minWidth: 100,
    render: (row, column, cellValue) => renderFee(cellValue)
  },
  {
    title: $t('token.historyPositionOpenFee'),
    dataIndex: 'openFee',
    align: 'right',
    minWidth: 100,
    render: (row, column, cellValue) => renderFee(cellValue)
  },
  {
    title: $t('token.historyPositionCloseFee'),
    dataIndex: 'closeFee',
    align: 'right',
    minWidth: 100,
    render: (row, column, cellValue) => renderFee(cellValue)
  },
  {
    title: $t('token.historyPositionOpenTime'),
    dataIndex: 'createdTime',
    align: 'left',
    width: 160,
    render: (row, column, cellValue, index) =>
      cellValue ? renderLongDate(row, column, Number(cellValue), index) : '--'
  },
  {
    title: $t('token.historyPositionCloseTime'),
    dataIndex: 'updatedTime',
    align: 'left',
    width: 160,
    render: (row, column, cellValue, index) =>
      cellValue ? renderLongDate(row, column, Number(cellValue), index) : '--'
  }
])

const { send: fetchHistoryPositions } = useRequest(
  () => api_getFuturesHistoryPositions({
    credentialId: queryParams.credentialId,
    vsTokenId: hasVsTokenIdFilter.value ? props.vsTokenId : void 0
  }),
  { immediate: false }
).onSuccess(({ data }) => {
  list.value = Array.isArray(data) ? data : []
  emit('loaded', { total: list.value.length, updatedAt: Date.now() })
}).onError(error => {
  console.error(error)
  list.value = []
  emit('loaded', { total: 0, updatedAt: Date.now() })
})

async function reload() {
  if (!canFetch.value) {
    list.value = []
    emit('loaded', { total: 0, updatedAt: Date.now() })
    return
  }

  loading.value = true
  try {
    await fetchHistoryPositions()
  } finally {
    loading.value = false
  }
}

const { send: fetchCredentialList } = useRequest(
  () => api_getTradeApiList({ exchange: TRADE_DIALOG_EXCHANGE }),
  { immediate: false }
).onSuccess(({ data }) => {
  credentialList.value = data.list ?? []
  if (isCredentialExternal.value)
    return

  queryParams.credentialId = resolveTradeCredentialFilterSelection(
    credentialList.value,
    queryParams.credentialId,
    { includeOther: false }
  )
})

watch(() => queryParams.credentialId, reload)
watch(() => props.vsTokenId, reload)

watch(canFetch, canFetchValue => {
  if (!canFetchValue) {
    list.value = []
    emit('loaded', { total: 0, updatedAt: Date.now() })
    return
  }
  reload()
}, { immediate: true })

watch(
  () => userStore.isLogin,
  isLogin => {
    if (!isLogin) {
      credentialList.value = []
      if (!isCredentialExternal.value)
        queryParams.credentialId = ''
      list.value = []
      return
    }

    if (isCredentialExternal.value)
      return

    fetchCredentialList()
  },
  { immediate: true }
)

defineExpose({
  refresh: reload
})
</script>

<template>
  <div class="history-position-panel">
    <div v-if="!isCredentialExternal" class="flex items-center gap-12px mb-16px">
      <t-select
        v-model="queryParams.credentialId"
        class="flex-1"
        :disabled="!credentialOptions?.length"
        :options="credentialOptions"
        :placeholder="$t('user.tradeApiApiPlaceholder')"
      />
    </div>
    <Table
      :data="list"
      :columns
      :loading
      :pagination="false"
      data-key="positionId"
      @reload="reload"
    />
  </div>
</template>
