<script setup lang="ts">
import { api_getStrategyDetail } from '@valulu/api/strategy'
import { useRequest } from 'alova/client'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'
import DetailSkeleton from './components/DetailSkeleton.vue'
import Drawdown from './components/Drawdown.vue'
import Market from './components/Market.vue'
import Metrics from './components/Metrics.vue'
import Monthly from './components/Monthly.vue'

definePage({ layout: false })

const strategyId = ref('')
const hasRequested = ref(false)
const appStore = useAppStore()

const detailRequest = useRequest(
  () => api_getStrategyDetail({ strategyId: strategyId.value }),
  { immediate: false, initialData: undefined }
)
const { data: strategyDetail, loading, send } = detailRequest
const isLoading = computed(() => !hasRequested.value || loading.value)

function loadDetail() {
  hasRequested.value = true

  if (!strategyId.value) return

  void send()
}

watch(
  () => appStore.locale,
  () => {
    loadDetail()
  }
)

onLoad(options => {
  strategyId.value = String(options?.strategyId ?? '')
  loadDetail()
})
</script>

<template>
  <uni-layout name="default" :refresh="false">
    <template #title>
      {{ $t("strategy.detailTitle") }}
    </template>

    <DetailSkeleton v-if="isLoading" />

    <view v-else-if="strategyDetail" class="strategy-detail">
      <view class="strategy-detail__intro">
        <view class="text-body-3b color-text-950">
          {{ strategyDetail.strategy.name }}
        </view>
        <view class="mt-16rpx text-body-3 color-text-500">
          {{ strategyDetail.strategy.description || "--" }}
        </view>
      </view>

      <Market :strategy-detail="strategyDetail" />
      <Metrics :strategy-detail="strategyDetail" />
      <Drawdown :strategy-detail="strategyDetail" />
      <Monthly :strategy-detail="strategyDetail" />
      <view class="strategy-detail__bottom-space" />
    </view>

    <template #layout.bottom>
      <view v-if="strategyDetail" class="detail-actions">
        <div class="flex gap-16rpx py-16rpx">
          <wd-button class="flex-1" type="info" disabled>
            {{ $t('strategy.useStrategyComingSoon') }}
          </wd-button>
          <wd-button class="flex-1" type="info" disabled>
            {{ $t("strategy.copyStrategyComingSoon") }}
          </wd-button>
        </div>
      </view>
    </template>
  </uni-layout>
</template>

<style scoped lang="less">
.strategy-detail {
  background: var(--v-bg-000);
}
.strategy-detail__intro {
  padding: 32rpx;
  border-bottom: 1px solid var(--v-border-200);
}
.strategy-detail__bottom-space {
  height: calc(144rpx + env(safe-area-inset-bottom));
}
.detail-actions {
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 10;
  padding: 0 32rpx calc(16rpx + env(safe-area-inset-bottom));
  border-top: 1px solid var(--v-border-200);
  background: var(--v-bg-000);
}
</style>
