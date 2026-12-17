<script setup lang="ts">
import type { FuturesTokenPositionItem } from '@valulu/api/tradeApi'
import type { SpotTradeListProps, TradeListLoadedPayload } from './types'
import { api_getFuturesPositionsByToken } from '@valulu/api/tradeApi'
import { useRequest } from 'alova/client'
import Empty from '@/components/Empty/index.vue'
import TradeListSkeleton from './TradeListSkeleton.vue'
import TradePositionCard from './TradePositionCard.vue'

const props = defineProps<Pick<SpotTradeListProps, 'credentialId' | 'vsTokenId'>>()

const emit = defineEmits<{
  loaded: [payload: TradeListLoadedPayload]
}>()

const positions = ref<FuturesTokenPositionItem[]>([])

const { loading, send } = useRequest(
  () => api_getFuturesPositionsByToken({
    credentialId: props.credentialId,
    vsTokenId: props.vsTokenId
  }),
  { immediate: false }
).onSuccess(({ data }) => {
  positions.value = Array.isArray(data) ? data : []
  emit('loaded', { total: positions.value.length, updatedAt: Date.now() })
}).onError(error => {
  console.error(error)
  positions.value = []
  emit('loaded', { total: 0, updatedAt: Date.now() })
})

function refresh() {
  if (!props.credentialId) {
    positions.value = []
    emit('loaded', { total: 0, updatedAt: Date.now() })
    return
  }

  return send()
}

function loadMore() {}

watch(
  [() => props.credentialId, () => props.vsTokenId],
  () => refresh(),
  { immediate: true }
)

defineExpose({ refresh, loadMore })
</script>

<template>
  <view class="position-table">
    <TradeListSkeleton v-if="loading && !positions.length" />
    <Empty v-else-if="!positions.length" class="position-table__empty" :tip="$t('token.contractPositionEmpty')" />
    <template v-else>
      <TradePositionCard
        v-for="position in positions"
        :key="`${position.symbol}-${position.holdSide}`"
        :position="position"
        :credential-id="credentialId"
        :vs-token-id="vsTokenId"
        @success="refresh"
      />
    </template>
  </view>
</template>

<style scoped lang="less">
.position-table__empty {
  height: 320rpx;
}
</style>
