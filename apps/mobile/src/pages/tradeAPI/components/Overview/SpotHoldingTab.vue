<script setup lang="ts">
import type { TradeApiSpotHolding } from '@valulu/api/tradeApi'
import { api_getTradeApiHoldingPage } from '@valulu/api/tradeApi'
import { SkeletonText } from '@/components/Skeleton'
import { $b } from '@/utils'

const props = defineProps<{
  credentialId: string
}>()

const emit = defineEmits<{
  trade: [holding: TradeApiSpotHolding]
}>()

const holdings = ref<TradeApiSpotHolding[]>([])
const loading = ref(false)
let requestId = 0

function formatNumber(value: string) {
  return $b(value).toFormatKMB()
}

async function loadHoldings() {
  const currentRequestId = ++requestId
  if (!props.credentialId) {
    holdings.value = []
    return
  }

  loading.value = true
  try {
    const response = await api_getTradeApiHoldingPage({
      credentialId: props.credentialId,
      spotPage: 1,
      spotPageSize: 100
    })
    if (currentRequestId === requestId) {
      holdings.value = response.spotHoldings?.list ?? []
    }
  } catch {
    if (currentRequestId === requestId) {
      holdings.value = []
    }
  } finally {
    if (currentRequestId === requestId) {
      loading.value = false
    }
  }
}

watch(() => props.credentialId, () => {
  void loadHoldings()
}, { immediate: true })

onBeforeUnmount(() => {
  requestId++
})
</script>

<template>
  <view class="spot-holding-tab">
    <template v-if="loading">
      <view v-for="index in 2" :key="index" class="spot-holding-tab__skeleton">
        <view class="spot-holding-tab__skeleton-header">
          <SkeletonText class="w-120rpx" font="text-body-3b" />
          <SkeletonText class="w-128rpx" font="text-caption-1" />
        </view>
        <view class="spot-holding-tab__skeleton-metrics">
          <SkeletonText v-for="metric in 4" :key="metric" font="text-caption-2" />
          <SkeletonText v-for="metric in 4" :key="`value-${metric}`" font="text-caption-1" />
        </view>
      </view>
    </template>
    <template v-else-if="holdings.length">
      <template v-for="(holding, index) in holdings" :key="holding.coin">
        <view class="spot-holding-tab__item">
          <view class="spot-holding-tab__header">
            <view class="spot-holding-tab__coin">
              <!-- <CoinImage :size="48" /> -->
              <text class="text-body-3b color-text-950">
                {{ holding.coin }}
              </text>
            </view>
            <wd-button class="spot-holding-tab__trade" size="small" type="info" plain @click="emit('trade', holding)">
              {{ $t('user.tradeApiTrade') }}
            </wd-button>
          </view>
          <view class="spot-holding-tab__metrics">
            <view class="spot-holding-tab__metric">
              <text class="text-caption-2 color-text-500">
                {{ $t('user.tradeApiHoldingAmount') }}
              </text>
              <text class="text-caption-1 color-text-950">
                {{ formatNumber(holding.total) }}
              </text>
            </view>
            <view class="spot-holding-tab__metric">
              <text class="text-caption-2 color-text-500">
                {{ $t('user.tradeApiHoldingValueUsdt') }}
              </text>
              <text class="text-caption-1 color-text-950">
                {{ formatNumber(holding.valueUsdt) }}
              </text>
            </view>
            <view class="spot-holding-tab__metric">
              <text class="text-caption-2 color-text-500">
                {{ $t('user.tradeApiAvailableAmount') }}
              </text>
              <text class="text-caption-1 color-text-950">
                {{ formatNumber(holding.available) }}
              </text>
            </view>
            <view class="spot-holding-tab__metric">
              <text class="text-caption-2 color-text-500">
                {{ $t('user.tradeApiFrozenAmount') }}
              </text>
              <text class="text-caption-1 color-text-950">
                {{ formatNumber(holding.frozen) }}
              </text>
            </view>
          </view>
        </view>
        <wd-divider v-if="index < holdings.length - 1" />
      </template>
    </template>
    <v-empty v-else />
  </view>
</template>

<style scoped lang="less">
.spot-holding-tab {
  padding: 32rpx 0;

  &__header,
  &__coin {
    display: flex;
    align-items: center;
  }

  &__header {
    justify-content: space-between;
  }

  &__coin {
    gap: 16rpx;
  }

  &__trade {
    width: 128rpx;
  }

  &__skeleton-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  &__skeleton-metrics {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 8rpx 16rpx;
    margin-top: 24rpx;

    :nth-child(n + 5) {
      width: 70%;
    }
  }

  &__metrics {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    column-gap: 16rpx;
    row-gap: 24rpx;
    margin-top: 24rpx;
  }

  &__metric {
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 8rpx;
  }
}
</style>
