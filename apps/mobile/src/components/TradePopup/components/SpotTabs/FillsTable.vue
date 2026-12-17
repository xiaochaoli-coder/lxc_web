<script setup lang="ts">
import type { FillByTokenItem } from '@valulu/api/tradeOrder'
import type { SpotTradeListProps, TradeListLoadedPayload } from './types'
import { api_getFuturesFillsByToken, api_getSpotFillsByToken } from '@valulu/api/tradeOrder'
import { usePagination } from 'alova/client'
import Empty from '@/components/Empty/index.vue'
import TradeFillCard from './TradeFillCard.vue'
import TradeListSkeleton from './TradeListSkeleton.vue'

const props = withDefaults(defineProps<SpotTradeListProps>(), {
  tradeType: 1,
  symbols: () => []
})

const emit = defineEmits<{
  loaded: [payload: TradeListLoadedPayload]
}>()

function fetchFills(currentPage: number, currentPageSize: number) {
  const params = {
    page: currentPage,
    pageSize: currentPageSize,
    credentialId: Number(props.credentialId),
    vsTokenId: props.vsTokenId
  }

  return props.tradeType === 2
    ? api_getFuturesFillsByToken(params)
    : api_getSpotFillsByToken(params)
}

const pagination = usePagination(
  (currentPage, currentPageSize) => fetchFills(currentPage, currentPageSize) as ReturnType<typeof api_getFuturesFillsByToken>,
  {
    append: true,
    immediate: false,
    initialData: { total: 0, list: [] as FillByTokenItem[] },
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
  <view class="fills-table">
    <TradeListSkeleton v-if="loading && !data.length" />
    <Empty v-else-if="!data.length" class="fills-table__empty" />
    <template v-else>
      <TradeFillCard
        v-for="(fill, index) in data"
        :key="`${fill.time}-${fill.direction}-${fill.size}-${index}`"
        :fill="fill"
        :symbols="symbols"
      />
      <wd-loadmore :state="loadMoreState" />
    </template>
  </view>
</template>

<style scoped lang="less">
.fills-table__empty {
  height: 320rpx;
}
</style>
