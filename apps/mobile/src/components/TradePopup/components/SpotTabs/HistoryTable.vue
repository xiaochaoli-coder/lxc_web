<script setup lang="ts">
import type { TradeOrderItem } from '@valulu/api/tradeOrder'
import type { SpotTradeListProps, TradeListLoadedPayload } from './types'
import { api_getTradeOrderHistory } from '@valulu/api/tradeOrder'
import { usePagination } from 'alova/client'
import Empty from '@/components/Empty/index.vue'
import TradeListSkeleton from './TradeListSkeleton.vue'
import TradeOrderCard from './TradeOrderCard.vue'

const props = withDefaults(defineProps<SpotTradeListProps>(), {
  tradeType: 1,
  symbols: () => []
})

const emit = defineEmits<{
  loaded: [payload: TradeListLoadedPayload]
}>()

const pagination = usePagination(
  (currentPage, currentPageSize) => api_getTradeOrderHistory({
    page: currentPage,
    pageSize: currentPageSize,
    credentialId: props.credentialId,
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

function refresh() {
  if (!props.credentialId) {
    data.value = []
    total.value = 0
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
  <view class="history-table">
    <TradeListSkeleton v-if="loading && !data.length" />
    <Empty v-else-if="!data.length" class="history-table__empty" />
    <template v-else>
      <TradeOrderCard
        v-for="order in data"
        :key="order.id"
        :order="order"
        :symbols="symbols"
        variant="history"
      />
      <wd-loadmore :state="loadMoreState" />
    </template>
  </view>
</template>

<style scoped lang="less">
.history-table__empty {
  height: 320rpx;
}
</style>
