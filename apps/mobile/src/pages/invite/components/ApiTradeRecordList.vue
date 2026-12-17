<script setup lang="ts">
import { api_getRebateRecordsPage } from '@valulu/api/commission'
import { SkeletonText } from '@/components/Skeleton'
import { $t } from '@/utils'
import {
  formatDateTime,
  formatRebateAmount,
  formatVolume
} from '../format'
import { INVITE_TYPE_TO_REBATE_TYPE } from '../types'
import { useAccumulativeRecordList } from '../useAccumulativeRecordList'
import RecordListFooter from './RecordListFooter.vue'

const props = withDefaults(defineProps<{
  scrollEnabled?: boolean
  bodyMaxHeightPx?: number
}>(), {
  scrollEnabled: false,
  bodyMaxHeightPx: 0
})

const {
  list,
  loading,
  finished,
  loadMore
} = useAccumulativeRecordList(
  (pageNo, size) =>
    api_getRebateRecordsPage({
      page: pageNo,
      pageSize: size,
      type: INVITE_TYPE_TO_REBATE_TYPE.apiTrade
    })
)

const bodyStyle = computed(() => {
  if (!props.scrollEnabled || !props.bodyMaxHeightPx) return undefined
  return { maxHeight: `${props.bodyMaxHeightPx}px` }
})

defineExpose({ loadMore })
</script>

<template>
  <view class="api-trade-record invite-record-section">
    <view class="api-trade-record__header invite-record-section__header p-32rpx">
      <text class="text-body-3b color-text-950">
        {{ $t('user.tradeRebateRecord') }}
      </text>
    </view>

    <scroll-view
      class="api-trade-record__scroll invite-record-section__body"
      :style="bodyStyle"
      :scroll-y="scrollEnabled"
      :lower-threshold="120"
      @scrolltolower="loadMore"
    >
      <view class="api-trade-record__list">
        <template v-if="loading && !list.length">
          <view
            v-for="item in 5"
            :key="item"
            class="api-trade-record__item"
          >
            <SkeletonText font="text-body-3b" />
            <view class="mt-8rpx">
              <SkeletonText font="text-caption-1" />
            </view>
          </view>
        </template>

        <template v-else>
          <view
            v-for="item in list"
            :key="`${item.createTime}-${item.settleDate}-${item.amount}`"
            class="api-trade-record__item"
          >
            <view class="api-trade-record__row">
              <view class="api-trade-record__trade flex items-center gap-16rpx min-w-0">
                <v-svg-icon v-if="item.token" icon="Usdt" size="48rpx" />
                <view
                  v-else
                  class="api-trade-record__token-fallback"
                >
                  <text class="text-caption-2 color-text-500">
                    {{ (item.token || 'U').slice(0, 1) }}
                  </text>
                </view>
                <text class="text-body-3b color-text-950 truncate">
                  {{ formatVolume(item.tradeAmount) }}
                </text>
              </view>
              <text class="text-body-3b color-state-success-500 shrink-0">
                {{ formatRebateAmount(item.amount) }}
              </text>
            </view>
            <view class="api-trade-record__row">
              <text class="text-caption-1 color-text-500 shrink-0">
                {{ $t('user.settlementDate') }}：
              </text>
              <text class="text-caption-1 color-text-500 text-right">
                {{ formatDateTime(item.settleDate) }}
              </text>
            </view>
            <view class="api-trade-record__row">
              <text class="text-caption-1 color-text-500 shrink-0">
                {{ $t('user.rebateTime') }}：
              </text>
              <text class="text-caption-1 color-text-500 text-right">
                {{ formatDateTime(item.createTime) }}
              </text>
            </view>
          </view>

          <view v-if="loading && list.length" class="api-trade-record__loading">
            <SkeletonText font="text-caption-1" />
          </view>

          <RecordListFooter v-if="finished" />
          <v-empty v-else-if="!loading && !list.length" />
        </template>
      </view>
    </scroll-view>
  </view>
</template>

<style scoped lang="less">
.api-trade-record {
  display: flex;
  flex-direction: column;
  gap: 32rpx;

  &__header {
    flex-shrink: 0;
    background: var(--v-bg-000);
  }

  &__scroll {
    width: 100%;
  }

  &__list {
    display: flex;
    flex-direction: column;
    padding: 0 32rpx 32rpx 32rpx;
  }

  &__item {
    display: flex;
    flex-direction: column;
    gap: 8rpx;
    padding: 24rpx 0;
    border-bottom: 1rpx solid var(--v-border-200);
  }

  &__row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 24rpx;
  }

  &__trade {
    flex: 1;
    min-width: 0;
  }

  &__token-fallback {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32rpx;
    height: 32rpx;
    border-radius: 50%;
    background: var(--v-bg-50);
    flex-shrink: 0;
  }

  &__loading {
    padding: 32rpx 0;
  }
}
</style>
