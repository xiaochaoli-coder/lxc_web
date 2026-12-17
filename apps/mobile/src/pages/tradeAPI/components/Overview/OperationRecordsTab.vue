<script setup lang="ts">
import type { TradeApiOperationRecord } from '@valulu/api/tradeApi'
import { api_getTradeApiOperationRecordPage } from '@valulu/api/tradeApi'
import dayjs from 'dayjs'
import { SkeletonText } from '@/components/Skeleton'
import Tag from '@/components/Tag'
import { $b } from '@/utils'

const props = defineProps<{
  credentialId: string
}>()

const PAGE_SIZE = 100

const records = ref<TradeApiOperationRecord[]>([])
const loading = ref(false)
let requestId = 0

function formatNumber(value: string | null) {
  return value ? $b(value).toFormatKMB() : '--'
}

function formatTime(value: string) {
  return dayjs(Number(value)).format('YYYY/MM/DD HH:mm:ss')
}

function getDirection(record: TradeApiOperationRecord) {
  if (record.type === 2 && record.tradeSide === 'open') {
    return record.side === 1
      ? { label: $t('user.tradeDialogOpenLong'), tone: 'buy' }
      : { label: $t('user.tradeDialogOpenShort'), tone: 'sell' }
  }

  if (record.type === 2 && record.tradeSide === 'close') {
    return record.side === 1
      ? { label: $t('user.tradeDialogCloseShort'), tone: 'buy' }
      : { label: $t('user.tradeDialogCloseLong'), tone: 'sell' }
  }

  return record.side === 1
    ? { label: $t('mock.buy'), tone: 'buy' }
    : { label: $t('mock.sell'), tone: 'sell' }
}

function getStrategyLabel(record: TradeApiOperationRecord) {
  const labels: Record<string, string> = {
    TPSL: $t('user.tradeApiStrategyTpsl'),
    TRIGGER: $t('user.tradeApiStrategyTrigger'),
    TRAILING: $t('user.tradeApiStrategyTrailing')
  }
  return record.strategyType ? (labels[record.strategyType] ?? $t('user.unknown')) : $t('user.tradeApiStrategyNormal')
}

function getSourceLabel(record: TradeApiOperationRecord) {
  const labels: Record<string, string> = {
    PLATFORM: $t('user.tradeApiOrderSourcePlatform'),
    API: $t('user.tradeApiOrderSourceApi'),
    WEB: $t('user.tradeApiOrderSourceWeb'),
    APP: $t('user.tradeApiOrderSourceApp'),
    SYS: $t('user.tradeApiOrderSourceSystem'),
    TPSL: $t('user.tradeApiStrategyTpsl'),
    FLASH_CLOSE: $t('user.tradeApiOrderSourceSystem'),
    REVERSE: $t('user.tradeApiOrderSourceSystem')
  }
  return record.orderSource ? (labels[record.orderSource] ?? '--') : '--'
}

async function loadRecords() {
  const currentRequestId = ++requestId
  if (!props.credentialId) {
    records.value = []
    return
  }

  loading.value = true
  try {
    const response = await api_getTradeApiOperationRecordPage({
      credentialId: props.credentialId,
      page: 1,
      pageSize: PAGE_SIZE
    })
    if (currentRequestId === requestId) {
      records.value = response.list ?? []
    }
  } catch {
    if (currentRequestId === requestId) {
      records.value = []
    }
  } finally {
    if (currentRequestId === requestId) {
      loading.value = false
    }
  }
}

watch(() => props.credentialId, () => {
  void loadRecords()
}, { immediate: true })

onBeforeUnmount(() => {
  requestId++
})
</script>

<template>
  <view class="operation-records-tab">
    <template v-if="loading">
      <view v-for="index in 2" :key="index" class="operation-records-tab__skeleton">
        <SkeletonText class="w-160rpx" font="text-body-4b" />
        <SkeletonText class="mt-16rpx w-240rpx" font="text-caption-1" />
        <view class="operation-records-tab__skeleton-badges">
          <SkeletonText v-for="badge in 4" :key="badge" class="w-64rpx" font="text-caption-1" />
        </view>
        <view class="operation-records-tab__skeleton-metrics">
          <SkeletonText v-for="metric in 6" :key="metric" font="text-caption-2" />
          <SkeletonText v-for="metric in 6" :key="`value-${metric}`" font="text-caption-1" />
        </view>
      </view>
    </template>
    <template v-else-if="records.length">
      <template v-for="(record, index) in records" :key="record.id">
        <view class="operation-records-tab__item">
          <view class="operation-records-tab__head">
            <text class="text-body-3b color-text-950">
              {{ record.symbol }}
            </text>
          </view>
          <text class="operation-records-tab__time text-caption-1 color-text-500">
            {{ formatTime(record.fillTime) }}
          </text>
          <view class="operation-records-tab__badges">
            <Tag>
              {{ record.type === 1 ? $t('common.spot') : $t('common.futures') }}
            </Tag>
            <Tag>
              {{ getStrategyLabel(record) }}
            </Tag>
            <Tag>
              {{ getSourceLabel(record) }}
            </Tag>
            <Tag
              :theme="getDirection(record).tone === 'buy' ? 'success' : 'default'"
              :class="getDirection(record).tone === 'buy' ? null : 'operation-records-tab__badge--sell'"
            >
              {{ getDirection(record).label }}
            </Tag>
          </view>
          <view class="operation-records-tab__metrics">
            <view class="operation-records-tab__metric">
              <text class="text-caption-2 color-text-500">
                {{ $t('mock.filledPrice') }}
              </text>
              <text class="text-caption-1 color-text-950">
                {{ formatNumber(record.fillPrice) }}
              </text>
            </view>
            <view class="operation-records-tab__metric">
              <text class="text-caption-2 color-text-500">
                {{ $t('mock.filledAmount') }}
              </text>
              <text class="text-caption-1 color-text-950">
                {{ formatNumber(record.fillSize) }}
              </text>
            </view>
            <view class="operation-records-tab__metric">
              <text class="text-caption-2 color-text-500">
                {{ $t('mock.filledTotal') }}
              </text>
              <text class="text-caption-1" :class="getDirection(record).tone === 'buy' ? 'color-state-success-500' : 'color-state-error-500'">
                {{ formatNumber(record.fillAmount) }}
              </text>
            </view>
            <view class="operation-records-tab__metric">
              <text class="text-caption-2 color-text-500">
                {{ $t('user.tradeApiOpFee') }}
              </text>
              <text class="text-caption-1 color-text-950">
                {{ formatNumber(record.fee) }}
              </text>
            </view>
            <view class="operation-records-tab__metric">
              <text class="text-caption-2 color-text-500">
                {{ $t('user.tradeApiOpFeeCurrency') }}
              </text>
              <text class="text-caption-1 color-text-950">
                {{ record.feeCurrency || '--' }}
              </text>
            </view>
            <view class="operation-records-tab__metric">
              <text class="text-caption-2 color-text-500">
                {{ $t('user.tradeApiFuturesCredentialLabel') }}
              </text>
              <text class="text-caption-1 color-text-950">
                {{ record.credentialLabel || '--' }}
              </text>
            </view>
          </view>
        </view>
        <wd-divider v-if="index < records.length - 1" />
      </template>
    </template>
    <v-empty v-else />
  </view>
</template>

<style scoped lang="less">
.operation-records-tab {
  padding: 32rpx 0;

  &__head,
  &__badges {
    display: flex;
    align-items: center;
  }

  &__skeleton-badges {
    display: flex;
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

  &__time {
    display: block;
    margin-top: 16rpx;
  }

  &__badges {
    flex-wrap: wrap;
    gap: 16rpx;
    margin-top: 16rpx;
  }

  :deep(.tag.operation-records-tab__badge--sell) {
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
