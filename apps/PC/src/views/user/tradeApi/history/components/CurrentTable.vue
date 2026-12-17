<script setup lang="tsx">
import type { TradeApiOverviewPageResult, TradeApiSecurityStatus } from '@valulu/api/tradeApi'
import type { TradeOrderItem, TradeOrderStatusPush, TradeType } from '@valulu/api/tradeOrder'
import type { SelectProps } from 'tdesign-vue-next'
import type { Column } from '@/components/Table'
import { api_getTradeApiList, api_getTradeApiSecurityStatus } from '@valulu/api/tradeApi'
import { api_cancelTradeOrder, api_chaseFuturesOrder, api_getTradeOrderActive } from '@valulu/api/tradeOrder'
import { usePagination } from 'alova/client'
import { Link, MessagePlugin } from 'tdesign-vue-next'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import Table from '@/components/Table'
import { useTradeOrderWsStore } from '@/stores/tradeOrderWs'
import { useUserStore } from '@/stores/user.ts'
import { TRADE_DIALOG_EXCHANGE } from '../../components/TradeDialog/config'
import TradePasswordVerifyDialog from '../../components/TradeDialog/TradePasswordVerifyDialog.vue'
import { useTradeDialogPreOrderRefreshBus } from '../../eventBus'
import { isTerminalTradeOrderStatus, patchTradeOrderItem } from '../../utils/tradeOrderWs'
import {
  normalizeTradeCredentialFilterOptions,
  resolveTradeCredentialFilterSelection
} from './tradeCredentialFilterOptions'
import { buildCurrentTradeOrderColumns } from './tradeOrderTableColumns'

interface Props {
  vsTokenId?: number | string
  /** 外部传入时同步到内部筛选，不再由组件自行决议默认账户 */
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

const queryParams = reactive<{
  credentialId: string
  tradeType: '' | TradeType
}>({
  credentialId: props.credentialId ?? '',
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
const { emitTradeDialogPreOrderRefresh } = useTradeDialogPreOrderRefreshBus()
const tradePasswordVerifyDialogRef = useTemplateRef<InstanceType<typeof TradePasswordVerifyDialog>>('tradePasswordVerifyDialog')

const cancelingOrderId = ref<number | null>(null)
const chasingOrderId = ref<number | null>(null)
const securityInfo = ref<TradeApiSecurityStatus>({ set: false, status: null })
const credentialList = ref<TradeApiOverviewPageResult[]>([])
const credentialOptions = computed<SelectProps['options']>(() =>
  normalizeTradeCredentialFilterOptions(credentialList.value, {
    includeOther: false
  })
)

function buildQuery(page: number, pageSize: number) {
  return {
    page,
    pageSize,
    credentialId: queryParams.credentialId ? Number(queryParams.credentialId) : void 0,
    tradeType: queryParams.tradeType || void 0,
    vsTokenId: hasVsTokenIdFilter.value ? props.vsTokenId : void 0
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
  (page, currentPageSize) => api_getTradeOrderActive(buildQuery(page, currentPageSize)),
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
  async isLogin => {
    if (!isLogin) {
      securityInfo.value = { set: false, status: null }
      credentialList.value = []
      if (!isCredentialExternal.value)
        queryParams.credentialId = ''
      return
    }

    try {
      const tradeApiSecurityStatus = await api_getTradeApiSecurityStatus()
      securityInfo.value = tradeApiSecurityStatus

      if (isCredentialExternal.value)
        return

      const tradeApiListResult = await api_getTradeApiList({ exchange: TRADE_DIALOG_EXCHANGE })
      credentialList.value = tradeApiListResult.list ?? []
      queryParams.credentialId = resolveTradeCredentialFilterSelection(
        credentialList.value,
        queryParams.credentialId,
        { includeOther: false }
      )
    } catch (error) {
      console.error(error)
    }
  },
  { immediate: true }
)

function canCancelOrder(status: TradeOrderItem['status']) {
  return status === 2 || status === 3
}

function canChaseOrder(row: TradeOrderItem) {
  return row.canChase === true && row.status !== 9
}

function isOrderOperating(row: TradeOrderItem) {
  return cancelingOrderId.value === row.id || chasingOrderId.value === row.id
}

function handleOrderStatusPush(payload: TradeOrderStatusPush) {
  const index = data.value.findIndex((row: TradeOrderItem) => row.id === payload.tradeOrderId)
  if (index === -1)
    return

  if (isTerminalTradeOrderStatus(payload.status)) {
    data.value = data.value.filter((row: TradeOrderItem) => row.id !== payload.tradeOrderId)
    if (total.value > 0)
      total.value -= 1
    if (!data.value.length && page.value > 1)
      reload()
    return
  }

  data.value = data.value.map((row: TradeOrderItem, rowIndex: number) =>
    rowIndex === index ? patchTradeOrderItem(row, payload) : row
  )
}

let unsubscribeOrderStatus: (() => void) | undefined
let unsubscribeReconnectSync: (() => void) | undefined
let unsubscribeOrderListRefresh: (() => void) | undefined

onMounted(() => {
  unsubscribeOrderStatus = tradeOrderWsStore.subscribeOrderStatus(handleOrderStatusPush)
  unsubscribeReconnectSync = tradeOrderWsStore.registerSyncOnReconnect(() => reload())
  unsubscribeOrderListRefresh = tradeOrderWsStore.subscribeOrderListRefresh(() => reload())
})

onUnmounted(() => {
  unsubscribeOrderStatus?.()
  unsubscribeReconnectSync?.()
  unsubscribeOrderListRefresh?.()
})

async function submitCancelOrder(orderId: number) {
  let tradePasswordToken: string | undefined

  if (securityInfo.value.set) {
    const token = await tradePasswordVerifyDialogRef.value?.open()
    if (!token)
      return

    tradePasswordToken = token
  }

  try {
    cancelingOrderId.value = orderId
    await api_cancelTradeOrder({
      tradeOrderId: orderId,
      tradePasswordToken
    })
    emitTradeDialogPreOrderRefresh({ source: 'cancelOrder' })
    MessagePlugin.success($t('user.tradeApiCancelOrderSuccess')).then()
    tradeOrderWsStore.notifyOrderListRefresh()
  } catch (error) {
    console.error(error)
  } finally {
    cancelingOrderId.value = null
  }
}

function handleCancelOrder(row: TradeOrderItem) {
  if (!canCancelOrder(row.status) || isOrderOperating(row))
    return

  const dialog = ConfirmDialog({
    type: 'warning',
    title: $t('user.tradeApiCancelOrderConfirmTitle'),
    content: $t('user.tradeApiCancelOrderConfirmContent', { symbol: row.symbol }),
    onConfirm: async () => {
      dialog.destroy()
      await submitCancelOrder(row.id)
    }
  })
}

function getChaseErrorCode(error: unknown) {
  const errorMessage = typeof error === 'string' ? error : (error as Error)?.message ?? ''
  const matched = errorMessage.match(/21(?:070|074|075|051|054|058|059)/)
  return matched?.[0]
}

function handleChaseError(error: unknown) {
  const code = getChaseErrorCode(error)

  if (code === '21070' || code === '21074' || code === '21075') {
    reload()
    return
  }

  if (code === '21059') {
    MessagePlugin.info($t('user.tradeApiChaseOrderPendingConfirm')).then()
    reload()
    return
  }

  const errorMessage = typeof error === 'string' ? error : (error as Error)?.message
  const messageByCode: Record<string, string> = {
    21051: $t('user.tradeApiChaseOrderPermissionDenied'),
    21054: $t('user.tradeApiChaseOrderRetryLater'),
    21058: $t('user.tradeApiChaseOrderRetryLater')
  }
  MessagePlugin.error(messageByCode[code ?? ''] || errorMessage || $t('common.networkError')).then()
}

async function submitChaseOrder(row: TradeOrderItem) {
  let tradePasswordToken: string | undefined

  if (securityInfo.value.set) {
    const token = await tradePasswordVerifyDialogRef.value?.open()
    if (!token)
      return

    tradePasswordToken = token
  }

  try {
    chasingOrderId.value = row.id
    const result = await api_chaseFuturesOrder({
      tradeOrderId: row.id,
      tradePasswordToken
    })
    emitTradeDialogPreOrderRefresh({ source: 'chaseOrder' })
    data.value = data.value.map((item: TradeOrderItem) =>
      item.id === row.id ? { ...item, price: result.newPrice } : item
    )
    MessagePlugin.success(result.changed
      ? $t('user.tradeApiChaseOrderSuccess')
      : $t('user.tradeApiChaseOrderAlreadyBestPrice')).then()
    tradeOrderWsStore.notifyOrderListRefresh()
  } catch (error) {
    handleChaseError(error)
  } finally {
    chasingOrderId.value = null
  }
}

function handleChaseOrder(row: TradeOrderItem) {
  if (!canChaseOrder(row) || isOrderOperating(row))
    return

  const dialog = ConfirmDialog({
    type: 'warning',
    title: $t('user.tradeApiChaseOrderConfirmTitle'),
    content: $t('user.tradeApiChaseOrderConfirmContent'),
    onConfirm: async () => {
      dialog.destroy()
      await submitChaseOrder(row)
    }
  })
}

function renderOperation(row: TradeOrderItem) {
  if (!canCancelOrder(row.status) && !canChaseOrder(row))
    return ''

  return (
    <div class="flex justify-end gap-12px">
      {canChaseOrder(row) && (
        <Link
          theme="primary"
          hover="color"
          disabled={isOrderOperating(row)}
          onClick={() => handleChaseOrder(row)}
        >
          {$t('user.tradeApiChaseOrder')}
        </Link>
      )}
      {canCancelOrder(row.status) && (
        <Link
          theme="primary"
          hover="color"
          disabled={isOrderOperating(row)}
          onClick={() => handleCancelOrder(row)}
        >
          {$t('user.tradeApiCancelOrder')}
        </Link>
      )}
    </div>
  )
}

const columns = computed<Array<Column>>(() => [
  ...buildCurrentTradeOrderColumns(),
  {
    title: $t('user.operation'),
    dataIndex: 'operation',
    align: 'right',
    width: 136,
    fixed: 'right',
    render: row => renderOperation(row)
  }
])

defineExpose({
  refresh: reload
})
</script>

<template>
  <div class="current-table">
    <div
      v-if="!isCredentialExternal || !isTradeTypeExternal"
      class="flex items-center gap-12px"
    >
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
      :class="(!isCredentialExternal || !isTradeTypeExternal) && 'mt-16px'"
      :data
      :columns
      :total
      :loading
      data-key="id"
      @reload="reload"
    />
    <TradePasswordVerifyDialog ref="tradePasswordVerifyDialog" />
  </div>
</template>

<style scoped lang="less">
.current-table {
}
</style>
