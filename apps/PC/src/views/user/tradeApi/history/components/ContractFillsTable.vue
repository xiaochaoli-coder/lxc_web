<script setup lang="ts">
import type { TradeApiOverviewPageResult } from '@valulu/api/tradeApi'
import type { FillByTokenItem, TradeType } from '@valulu/api/tradeOrder'
import type { SelectProps } from 'tdesign-vue-next'
import { api_getTradeApiList } from '@valulu/api/tradeApi'
import { api_getFuturesFillsByToken, api_getSpotFillsByToken } from '@valulu/api/tradeOrder'
import { usePagination, useRequest } from 'alova/client'
import Table from '@/components/Table'
import { useTradeOrderWsStore } from '@/stores/tradeOrderWs'
import { useUserStore } from '@/stores/user.ts'
import { TRADE_DIALOG_EXCHANGE } from '../../components/TradeDialog/config'
import { buildContractFillsColumns } from './contractFillsTableColumns'
import {
  normalizeTradeCredentialFilterOptions,
  resolveTradeCredentialFilterSelection
} from './tradeCredentialFilterOptions'

interface Props {
  vsTokenId?: number | string
  credentialId?: string
  /** 1 现货 / 2 合约；外部传入时走对应成交明细接口 */
  tradeType?: TradeType
}

const props = withDefaults(defineProps<Props>(), {
  tradeType: 2
})

const emit = defineEmits<{
  loaded: [payload: { total: number, updatedAt: number }]
}>()

const userStore = useUserStore()
const tradeOrderWsStore = useTradeOrderWsStore()
const credentialList = ref<TradeApiOverviewPageResult[]>([])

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

const columns = computed(() => buildContractFillsColumns(props.tradeType))

watch(
  () => props.credentialId,
  credentialId => {
    if (credentialId === undefined)
      return
    queryParams.credentialId = credentialId
  }
)

function buildQuery(page: number, pageSize: number) {
  return {
    page,
    pageSize,
    vsTokenId: hasVsTokenIdFilter.value ? props.vsTokenId : void 0,
    credentialId: queryParams.credentialId ? Number(queryParams.credentialId) : void 0
  }
}

function fetchFills(page: number, pageSize: number) {
  const query = buildQuery(page, pageSize)
  if (props.tradeType === 1)
    return api_getSpotFillsByToken(query)

  return api_getFuturesFillsByToken(query)
}

const {
  loading,
  data,
  page,
  pageSize,
  total,
  reload
} = usePagination(
  (page, currentPageSize) => fetchFills(page, currentPageSize) as ReturnType<typeof api_getFuturesFillsByToken>,
  {
    initialData: {
      total: 0,
      list: [] as FillByTokenItem[]
    },
    initialPageSize: 10,
    data: response => response.list as FillByTokenItem[],
    middleware: (_context, next) => {
      if (!userStore.isLogin) return
      if (!queryParams.credentialId) return
      next()
    }
  }
)

const tableData = computed(() =>
  (data.value as FillByTokenItem[]).map((row: FillByTokenItem, index: number) => ({
    ...row,
    rowKey: `${row.time}-${row.direction}-${row.size}-${index}`
  }))
)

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
watch(() => props.tradeType, reload)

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
  <div class="contract-fills-table">
    <div v-if="!isCredentialExternal" class="flex items-center gap-12px">
      <t-select
        v-model="queryParams.credentialId"
        class="flex-1"
        :disabled="!credentialOptions?.length"
        :options="credentialOptions"
        :placeholder="$t('user.tradeApiApiPlaceholder')"
      />
    </div>
    <Table
      v-model:page="page"
      v-model:page-size="pageSize"
      :class="!isCredentialExternal && 'mt-16px'"
      :data="tableData"
      :columns
      :total
      :loading
      data-key="rowKey"
      @reload="reload"
    />
  </div>
</template>
