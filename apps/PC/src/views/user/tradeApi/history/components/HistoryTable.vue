<script setup lang="tsx">
import type { TradeApiOverviewPageResult } from '@valulu/api/tradeApi'
import type { TradeType } from '@valulu/api/tradeOrder'
import type { DateRangeValue, SelectProps } from 'tdesign-vue-next'
import { api_getTradeApiList } from '@valulu/api/tradeApi'
import { api_getTradeOrderHistory } from '@valulu/api/tradeOrder'
import { usePagination, useRequest } from 'alova/client'
import dayjs from 'dayjs'
import Table from '@/components/Table'
import { useTradeOrderWsStore } from '@/stores/tradeOrderWs'
import { useUserStore } from '@/stores/user.ts'
import { TRADE_DIALOG_EXCHANGE } from '../../components/TradeDialog/config'
import {
  normalizeTradeCredentialFilterOptions,
  resolveTradeCredentialFilterSelection
} from './tradeCredentialFilterOptions'
import { buildTradeOrderHistoryColumns } from './tradeOrderTableColumns'

interface Props {
  vsTokenId?: number | string
  credentialId?: string
  tradeType?: '' | TradeType
}

const props = defineProps<Props>()

const emit = defineEmits<{
  loaded: [payload: { total: number, updatedAt: number }]
}>()

const hasVsTokenIdFilter = computed(() => props.vsTokenId != null && props.vsTokenId !== '')
const isCredentialExternal = computed(() => props.credentialId !== undefined)
const isTradeTypeExternal = computed(() => props.tradeType !== undefined)

const TRADE_TYPE_OPTIONS = computed<SelectProps['options']>(() => [
  { label: $t('devPortal.allTypes'), value: '' },
  { label: $t('common.spot'), value: 1 },
  { label: $t('common.futures'), value: 2 }
])

const columns = computed(() => buildTradeOrderHistoryColumns())

const queryParams = reactive<{
  credentialId: string
  timeRange: DateRangeValue
  symbol: string
  tradeType: '' | TradeType
}>({
  credentialId: props.credentialId ?? '',
  timeRange: [],
  symbol: '',
  tradeType: props.tradeType ?? ''
})

watch(
  () => props.credentialId,
  credentialId => {
    if (credentialId === undefined)
      return
    queryParams.credentialId = credentialId
  }
)

watch(
  () => props.tradeType,
  tradeType => {
    if (tradeType === undefined)
      return
    queryParams.tradeType = tradeType
  }
)

const userStore = useUserStore()
const tradeOrderWsStore = useTradeOrderWsStore()
const credentialList = ref<TradeApiOverviewPageResult[]>([])
const credentialOptions = computed<SelectProps['options']>(() =>
  normalizeTradeCredentialFilterOptions(credentialList.value, {
    includeOther: true
  })
)

function formatBeginTimestamp(timestamp: number | string | Date | undefined) {
  if (!timestamp)
    return void 0

  return dayjs(timestamp).startOf('day').valueOf()
}

function formatEndTimestamp(timestamp: number | string | Date | undefined) {
  if (!timestamp)
    return void 0

  return dayjs(timestamp).add(1, 'day').startOf('day').valueOf() - 1
}

function buildQuery(page: number, pageSize: number) {
  const [begin, end] = Array.isArray(queryParams.timeRange) ? queryParams.timeRange : []

  return {
    page,
    pageSize,
    credentialId: queryParams.credentialId || void 0,
    tradeType: queryParams.tradeType || void 0,
    symbol: hasVsTokenIdFilter.value ? void 0 : (queryParams.symbol || void 0),
    vsTokenId: hasVsTokenIdFilter.value ? props.vsTokenId : void 0,
    beginTime: formatBeginTimestamp(begin),
    endTime: formatEndTimestamp(end)
  }
}

const {
  loading,
  data,
  page,
  pageSize,
  total,
  reload
} = usePagination(
  (page, currentPageSize) => api_getTradeOrderHistory(buildQuery(page, currentPageSize)),
  {
    initialData: {
      total: 0,
      list: []
    },
    initialPageSize: 10,
    data: response => response.list,
    middleware: (context, next) => {
      if (!userStore.isLogin) return
      if (!queryParams.credentialId) return
      next()
    }
  }
)

const { send: fetchCredentialList } = useRequest(
  () => api_getTradeApiList({ exchange: TRADE_DIALOG_EXCHANGE }),
  {
    immediate: false
  }
).onSuccess(({ data }) => {
  credentialList.value = data.list ?? []
  if (isCredentialExternal.value)
    return

  queryParams.credentialId = resolveTradeCredentialFilterSelection(
    credentialList.value,
    queryParams.credentialId,
    { includeOther: true }
  )
})

watch(queryParams, () => {
  reload()
}, {
  deep: true
})

watch(
  () => queryParams.credentialId,
  credentialId => {
    if (!credentialId) {
      data.value = []
      total.value = 0
    }
  }
)

watch(() => props.vsTokenId, reload)

watch(loading, (isLoading, wasLoading) => {
  if (wasLoading && !isLoading)
    emit('loaded', { total: total.value, updatedAt: Date.now() })
})

watch(
  () => userStore.isLogin,
  isLogin => {
    if (!isLogin) {
      credentialList.value = []
      if (!isCredentialExternal.value)
        queryParams.credentialId = ''
      return
    }

    if (isCredentialExternal.value)
      return

    fetchCredentialList()
  },
  { immediate: true }
)

let unsubscribeOrderListRefresh: (() => void) | undefined

onMounted(() => {
  unsubscribeOrderListRefresh = tradeOrderWsStore.subscribeOrderListRefresh(() => reload())
})

onUnmounted(() => {
  unsubscribeOrderListRefresh?.()
})

defineExpose({
  refresh: reload
})
</script>

<template>
  <div class="history-table">
    <div class="flex items-center gap-12px">
      <t-date-range-picker
        v-model="queryParams.timeRange"
        style="width: 260px; flex-shrink: 0;"
        clearable
        format="YYYY/MM/DD"
        value-type="time-stamp"
      />
      <t-input
        v-if="!hasVsTokenIdFilter"
        v-model="queryParams.symbol"
        class="flex-1"
        clearable
        :placeholder="$t('user.tradeApiSearchPair')"
      />
      <t-select
        v-if="!isCredentialExternal"
        v-model="queryParams.credentialId"
        class="flex-1"
        :disabled="!credentialOptions?.length"
        :options="credentialOptions"
        :placeholder="$t('user.tradeApiApiPlaceholder')"
      />
      <t-select
        v-if="!isTradeTypeExternal"
        v-model="queryParams.tradeType"
        class="flex-1"
        clearable
        :options="TRADE_TYPE_OPTIONS"
        :placeholder="$t('common.type')"
      />
    </div>
    <Table
      v-model:page="page"
      v-model:page-size="pageSize"
      class="mt-16px"
      :data
      :columns
      :total
      :loading
      data-key="id"
      @reload="reload"
    />
  </div>
</template>

<style scoped lang="less">
.history-table {
}
</style>
