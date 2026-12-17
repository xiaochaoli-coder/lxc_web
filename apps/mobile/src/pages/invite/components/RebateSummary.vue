<script setup lang="ts">
import type { RebateStatistics } from '@valulu/api/commission'
import type { InviteRebateType } from '../types'
import { api_getRebateStatistics } from '@valulu/api/commission'
import { SkeletonText } from '@/components/Skeleton'
import { $t } from '@/utils'
import { formatUsdt } from '../format'

const props = defineProps<{
  type: InviteRebateType
}>()

const CURRENCY = 'USDT'
const statistics = ref<RebateStatistics | null>(null)
const loading = ref(true)

const category = computed(() => {
  if (!statistics.value) return null
  switch (props.type) {
    case 'apiTrade':
      return statistics.value.apiTrading
    case 'friendTrade':
      return statistics.value.friendTrading
    case 'subscription':
      return statistics.value.friendSubscription
    default:
      return null
  }
})

onMounted(() => {
  api_getRebateStatistics()
    .then(res => {
      statistics.value = res
    })
    .finally(() => {
      loading.value = false
    })
})
</script>

<template>
  <view class="rebate-summary">
    <image
      class="rebate-summary__mascot"
      src="/static/images/invite/rebate-mascot.png"
      mode="aspectFit"
    />
    <view class="rebate-summary__content">
      <view class="flex flex-col gap-8rpx">
        <text class="text-caption-1 color-text-500">
          {{ $t('user.monthlyIncome') }}
        </text>
        <view v-if="loading" class="w-240rpx">
          <SkeletonText font="text-headline-4" />
        </view>
        <view v-else class="flex items-baseline gap-8rpx">
          <text class="text-headline-4 color-text-950">
            {{ formatUsdt(category?.monthlyIncome) }}
          </text>
          <text class="text-caption-1 color-text-950">
            {{ CURRENCY }}
          </text>
        </view>
      </view>
      <view class="rebate-summary__total">
        <text class="text-caption-1 color-text-500">
          {{ $t('user.totalCommissionRebate') }}
        </text>
        <view v-if="loading" class="w-280rpx">
          <SkeletonText font="text-body-3b" />
        </view>
        <view v-else class="flex items-baseline gap-8rpx">
          <text class="text-body-3b color-text-950">
            {{ formatUsdt(category?.totalAmount) }}
          </text>
          <text class="text-caption-2 color-text-500">
            {{ CURRENCY }}
          </text>
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped lang="less">
.rebate-summary {
  position: relative;
  margin: 0 32rpx;
  background: var(--v-bg-50);

  &__mascot {
    position: absolute;
    top: 28rpx;
    right: 32rpx;
    width: 240rpx;
    height: 164rpx;
    pointer-events: none;
  }

  &__content {
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    gap: 32rpx;
    padding: 16rpx 32rpx;
  }

  &__total {
    display: flex;
    align-items: center;
    gap: 32rpx;
    padding: 16rpx 24rpx;
    background: var(--v-bg-000);
  }
}
</style>
