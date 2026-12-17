<script setup lang="ts">
import type { TradeApiFuturesHolding } from '@valulu/api/tradeApi'
import { api_getTradeApiHoldingPage } from '@valulu/api/tradeApi'
import { SkeletonText } from '@/components/Skeleton'
import Tag from '@/components/Tag'
import { $b } from '@/utils'

const props = defineProps<{
  credentialId: string
}>()

const emit = defineEmits<{
  trade: [holding: TradeApiFuturesHolding]
}>()

const holdings = ref<TradeApiFuturesHolding[]>([])
const loading = ref(false)
let requestId = 0

function formatNumber(value: string) {
  return $b(value).toFormatKMB()
}

function formatPnl(value: string) {
  const formatted = formatNumber(value)
  return $b(value).gte(0) ? `+ ${formatted}` : formatted
}

function isLong(holding: TradeApiFuturesHolding) {
  return holding.holdSide === 'long'
}

function getPnlClass(value: string) {
  return $b(value).gte(0) ? 'color-state-success-500' : 'color-state-error-500'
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
      futuresPage: 1,
      futuresPageSize: 100
    })
    if (currentRequestId === requestId) {
      holdings.value = response.futuresHoldings?.list ?? []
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
  <view class="futures-holding-tab">
    <template v-if="loading">
      <view v-for="index in 2" :key="index" class="futures-holding-tab__skeleton">
        <view class="futures-holding-tab__skeleton-header">
          <SkeletonText class="w-120rpx" font="text-body-4b" />
          <SkeletonText class="w-128rpx" font="text-caption-1" />
        </view>
        <view class="futures-holding-tab__skeleton-badges">
          <SkeletonText v-for="badge in 3" :key="badge" class="w-64rpx" font="text-caption-1" />
        </view>
        <view class="futures-holding-tab__skeleton-metrics">
          <SkeletonText v-for="metric in 6" :key="metric" font="text-caption-2" />
          <SkeletonText v-for="metric in 6" :key="`value-${metric}`" font="text-caption-1" />
        </view>
      </view>
    </template>
    <template v-else-if="holdings.length">
      <template v-for="(holding, index) in holdings" :key="`${holding.symbol}-${holding.holdSide}`">
        <view class="futures-holding-tab__item">
          <view class="futures-holding-tab__header">
            <view class="futures-holding-tab__position-summary">
              <view class="futures-holding-tab__coin">
                <!-- <CoinImage :size="48" /> -->
                <text class="text-body-3b color-text-950">
                  {{ holding.symbol }}
                </text>
              </view>
              <view class="futures-holding-tab__badges">
                <Tag
                  :theme="isLong(holding) ? 'success' : 'default'"
                  :class="isLong(holding) ? null : 'futures-holding-tab__badge--short'"
                >
                  {{ isLong(holding) ? $t('user.tradeApiFuturesHoldLong') : $t('user.tradeApiFuturesHoldShort') }}
                </Tag>
                <Tag
                  :theme="isLong(holding) ? 'success' : 'default'"
                  :class="isLong(holding) ? null : 'futures-holding-tab__badge--short'"
                >
                  {{ holding.leverage }}x
                </Tag>
                <Tag>
                  {{ $t('user.tradeDialogMarginCross') }}
                </Tag>
              </view>
            </view>
            <wd-button class="futures-holding-tab__trade" size="small" type="info" plain @click="emit('trade', holding)">
              {{ $t('user.tradeApiTrade') }}
            </wd-button>
          </view>
          <view class="futures-holding-tab__metrics">
            <view class="futures-holding-tab__metric">
              <text class="text-caption-2 color-text-500">
                {{ $t('user.tradeApiHoldingAmount') }}
              </text>
              <text class="text-caption-1 color-text-950">
                {{ formatNumber(holding.total) }}
              </text>
            </view>
            <view class="futures-holding-tab__metric">
              <text class="text-caption-2 color-text-500">
                {{ $t('user.tradeApiFuturesCloseableAmount') }}
              </text>
              <text class="text-caption-1 color-text-950">
                {{ formatNumber(holding.available) }}
              </text>
            </view>
            <view class="futures-holding-tab__metric">
              <text class="text-caption-2 color-text-500">
                {{ $t('user.tradeApiFuturesUnrealizedPL') }}
              </text>
              <text class="text-caption-1" :class="getPnlClass(holding.unrealizedPL)">
                {{ formatPnl(holding.unrealizedPL) }}
              </text>
            </view>
            <view class="futures-holding-tab__metric">
              <text class="text-caption-2 color-text-500">
                {{ $t('common.markPrice') }}
              </text>
              <text class="text-caption-1 color-text-950">
                {{ formatNumber(holding.markPrice) }}
              </text>
            </view>
            <view class="futures-holding-tab__metric">
              <text class="text-caption-2 color-text-500">
                {{ $t('user.tradeApiFuturesLiquidationPrice') }}
              </text>
              <text class="text-caption-1 color-text-950">
                {{ formatNumber(holding.liquidationPrice) }}
              </text>
            </view>
            <view class="futures-holding-tab__metric">
              <text class="text-caption-2 color-text-500">
                {{ $t('user.tradeApiFuturesCredentialLabel') }}
              </text>
              <text class="text-caption-1 color-text-950">
                {{ holding.credentialLabel || '-' }}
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
.futures-holding-tab {
  padding: 32rpx 0;

  &__header,
  &__coin,
  &__badges,
  &__position-summary {
    display: flex;
    align-items: center;
  }

  &__header {
    gap: 16rpx;
    justify-content: space-between;
  }

  &__position-summary {
    min-width: 0;
    gap: 16rpx;
    overflow: hidden;
  }

  &__coin {
    gap: 16rpx;
  }

  &__trade {
    width: 128rpx;
  }

  &__skeleton-header,
  &__skeleton-badges {
    display: flex;
    align-items: center;
  }

  &__skeleton-header {
    justify-content: space-between;
  }

  &__skeleton-badges {
    gap: 16rpx;
    margin-top: 16rpx;
  }

  &__skeleton-metrics {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 8rpx 16rpx;
    margin-top: 16rpx;

    :nth-child(n + 7) {
      width: 70%;
    }
  }

  &__badges {
    gap: 16rpx;
    flex: none;
  }

  :deep(.tag.futures-holding-tab__badge--short) {
    color: var(--v-state-error-500);
    background: var(--v-alpha-red);
  }

  &__metrics {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 24rpx 16rpx;
    margin-top: 16rpx;
  }

  &__metric {
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 8rpx;
  }
}
</style>
