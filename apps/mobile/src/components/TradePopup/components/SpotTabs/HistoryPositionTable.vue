<script setup lang="ts">
import type { FuturesHistoryPositionItem } from '@valulu/api/tradeApi'
import type { SpotTradeListProps, TradeListLoadedPayload } from './types'
import { api_getFuturesHistoryPositions } from '@valulu/api/tradeApi'
import { useRequest } from 'alova/client'
import Empty from '@/components/Empty/index.vue'
import TradeHistoryPositionCard from './TradeHistoryPositionCard.vue'
import TradeListSkeleton from './TradeListSkeleton.vue'

const props = defineProps<Pick<SpotTradeListProps, 'credentialId' | 'vsTokenId'>>()

const emit = defineEmits<{
  loaded: [payload: TradeListLoadedPayload]
}>()

const pageSize = 10
const list = ref<FuturesHistoryPositionItem[]>([])
const visibleCount = ref(pageSize)

const visibleList = computed(() => list.value.slice(0, visibleCount.value))
const isLastPage = computed(() => visibleCount.value >= list.value.length)

const { loading, send } = useRequest(
  () => api_getFuturesHistoryPositions({
    credentialId: props.credentialId,
    vsTokenId: props.vsTokenId
  }),
  { immediate: false }
).onSuccess(({ data }) => {
  list.value = Array.isArray(data) ? data : []
  visibleCount.value = pageSize
  emit('loaded', { total: list.value.length, updatedAt: Date.now() })
}).onError(error => {
  console.error(error)
  list.value = []
  visibleCount.value = pageSize
  emit('loaded', { total: 0, updatedAt: Date.now() })
})

const loadMoreState = computed(() => loading.value ? 'loading' : isLastPage.value ? 'finished' : undefined)

function refresh() {
  if (!props.credentialId) {
    list.value = []
    visibleCount.value = pageSize
    emit('loaded', { total: 0, updatedAt: Date.now() })
    return
  }
  return send()
}

function loadMore() {
  if (loading.value || isLastPage.value || !props.credentialId)
    return
  visibleCount.value = Math.min(visibleCount.value + pageSize, list.value.length)
}

watch(
  [() => props.credentialId, () => props.vsTokenId],
  () => refresh(),
  { immediate: true }
)

defineExpose({ refresh, loadMore })
</script>

<template>
  <view class="history-position-table">
    <TradeListSkeleton v-if="loading && !list.length" />
    <Empty v-else-if="!list.length" class="history-position-table__empty" />
    <template v-else>
      <TradeHistoryPositionCard
        v-for="position in visibleList"
        :key="position.positionId"
        :position="position"
      />
      <wd-loadmore :state="loadMoreState" />
    </template>
  </view>
</template>

<style scoped lang="less">
.history-position-table__empty {
  height: 320rpx;
}
</style>
