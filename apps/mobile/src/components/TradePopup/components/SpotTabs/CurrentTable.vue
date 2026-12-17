<script setup lang="ts">
import type { TradeOrderItem } from '@valulu/api/tradeOrder'
import type { SpotTradeListProps, TradeListLoadedPayload } from './types'
import { api_verifyTradePassword } from '@valulu/api/tradeApi'
import { api_cancelTradeOrder, api_getTradeOrderActive } from '@valulu/api/tradeOrder'
import { usePagination } from 'alova/client'
import Empty from '@/components/Empty/index.vue'
import { useWotToast } from '@/hooks/useWotMessage'
import { $t } from '@/utils'
import {
  clearTradePasswordToken,
  hasValidTradePasswordToken,
  loadTradePasswordStatus,
  setTradePasswordToken,
  tradeState
} from '../../tradeState'
import TradePasswordPopup from '../TradePasswordPopup.vue'
import TradeListSkeleton from './TradeListSkeleton.vue'
import TradeOrderCard from './TradeOrderCard.vue'

const props = withDefaults(defineProps<SpotTradeListProps>(), {
  tradeType: 1,
  symbols: () => []
})

const emit = defineEmits<{
  loaded: [payload: TradeListLoadedPayload]
}>()

const toast = useWotToast()
const cancelingOrderId = ref<number | null>(null)
const pendingCancelOrder = ref<TradeOrderItem | null>(null)
const tradePasswordVisible = ref(false)

const pagination = usePagination(
  (currentPage, currentPageSize) => api_getTradeOrderActive({
    page: currentPage,
    pageSize: currentPageSize,
    credentialId: Number(props.credentialId),
    tradeType: props.tradeType,
    vsTokenId: props.vsTokenId
  }),
  {
    append: true,
    immediate: false,
    initialData: { total: 0, list: [] as TradeOrderItem[] },
    initialPageSize: 10,
    data: response => response.list
  }
)

const { loading, data, page, pageSize, total, isLastPage, reload } = pagination

const loadMoreState = computed(() => {
  if (loading.value)
    return 'loading'
  return isLastPage.value ? 'finished' : undefined
})

function clearList() {
  data.value = []
  total.value = 0
}

function refresh() {
  if (!props.credentialId) {
    clearList()
    return
  }

  page.value = 1
  return reload()
}

function loadMore() {
  if (loading.value || isLastPage.value || !props.credentialId)
    return
  page.value += 1
}

async function submitCancelOrder(order: TradeOrderItem, tradePasswordToken?: string) {
  cancelingOrderId.value = order.id
  try {
    await api_cancelTradeOrder({ tradeOrderId: order.id, tradePasswordToken })
    tradePasswordVisible.value = false
    pendingCancelOrder.value = null
    toast?.success($t('user.tradeApiCancelOrderSuccess'))
    clearList()
    await refresh()
  } finally {
    cancelingOrderId.value = null
  }
}

async function handleCancel(order: TradeOrderItem) {
  if (cancelingOrderId.value !== null)
    return

  const passwordStatus = await loadTradePasswordStatus()
  if (!passwordStatus)
    return

  if (!tradeState.tradePasswordSet) {
    await submitCancelOrder(order)
    return
  }

  if (tradeState.tradePasswordStatus === 0) {
    toast?.warning($t('user.tradePasswordDisabled'))
    return
  }

  if (hasValidTradePasswordToken()) {
    await submitCancelOrder(order, tradeState.tradePasswordToken || undefined)
    return
  }

  clearTradePasswordToken()
  pendingCancelOrder.value = order
  tradePasswordVisible.value = true
}

async function handleTradePasswordConfirm(password: string) {
  const order = pendingCancelOrder.value
  if (!order)
    return

  cancelingOrderId.value = order.id
  try {
    const result = await api_verifyTradePassword({ password })
    const token = typeof result === 'string' ? result : result.tradePasswordToken || result.token
    if (!token)
      return

    const expireSeconds = typeof result === 'string'
      ? 300
      : result.expireSeconds || result.expireInSeconds || 300
    setTradePasswordToken(token, expireSeconds)
    await submitCancelOrder(order, token)
  } catch {
    clearTradePasswordToken()
  } finally {
    cancelingOrderId.value = null
  }
}

function handleTradePasswordCancel() {
  if (cancelingOrderId.value !== null)
    return
  pendingCancelOrder.value = null
  tradePasswordVisible.value = false
}

watch(
  [() => props.credentialId, () => props.vsTokenId, () => props.tradeType],
  () => refresh(),
  { immediate: true }
)

watch(loading, (isLoading, wasLoading) => {
  if (wasLoading && !isLoading)
    emit('loaded', { total: total.value, updatedAt: Date.now() })
})

defineExpose({ refresh, loadMore })
</script>

<template>
  <view class="current-table">
    <TradeListSkeleton v-if="loading && !data.length" />
    <Empty v-else-if="!data.length" class="current-table__empty" />
    <template v-else>
      <TradeOrderCard
        v-for="order in data"
        :key="order.id"
        :order="order"
        :symbols="symbols"
        :canceling="cancelingOrderId === order.id"
        @cancel="handleCancel"
      />
      <wd-loadmore :state="loadMoreState" />
    </template>

    <TradePasswordPopup
      v-model="tradePasswordVisible"
      :loading="cancelingOrderId !== null"
      @confirm="handleTradePasswordConfirm"
      @cancel="handleTradePasswordCancel"
    />
  </view>
</template>

<style scoped lang="less">
.current-table__empty {
  height: 320rpx;
}
</style>
