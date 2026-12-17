<script setup lang="ts">
import type { RebateInviteStatistics } from '@valulu/api/partner'
import type { InviteRebateType } from '../types'
import { api_getInviteStatistics } from '@valulu/api/partner'
import { SkeletonText } from '@/components/Skeleton'
import { $t } from '@/utils'
import { formatVolume } from '../format'

const props = defineProps<{
  type: Extract<InviteRebateType, 'friendTrade' | 'subscription'>
}>()

interface StatItem {
  label: string
  value: string
}

const inviteStatistics = ref<RebateInviteStatistics | null>(null)
const loading = ref(true)

const items = computed<StatItem[]>(() => {
  if (props.type === 'friendTrade') {
    const stats = inviteStatistics.value?.friendTrading
    return [
      { label: 'inviteTotalCount', value: String(stats?.invitedUserCount || 0) },
      { label: 'tradeTotalCount', value: String(stats?.tradingUserCount || 0) },
      { label: 'friendTradeVolume', value: formatVolume(stats?.tradingAmount) }
    ]
  }

  const stats = inviteStatistics.value?.friendSubscription
  return [
    { label: 'inviteTotalCount', value: String(stats?.invitedUserCount || 0) },
    { label: 'paidTotalCount', value: String(stats?.paidOrderCount || 0) }
  ]
})

onMounted(() => {
  api_getInviteStatistics()
    .then(res => {
      inviteStatistics.value = res
    })
    .finally(() => {
      loading.value = false
    })
})
</script>

<template>
  <view class="invite-stats">
    <text class="text-body-3b color-text-950 px-32rpx">
      {{ $t('user.inviteStats') }}
    </text>
    <view class="invite-stats__grid" :class="props.type === 'friendTrade' && 'invite-stats__grid--trade'">
      <view
        v-for="item in items"
        :key="item.label"
        class="invite-stats__tile"
      >
        <text class="text-caption-1 color-text-500">
          {{ $t(`user.${item.label}`) }}
        </text>
        <view v-if="loading">
          <SkeletonText font="text-body-3b" />
        </view>
        <text v-else class="text-body-3b color-text-950">
          {{ item.value }}
        </text>
      </view>
    </view>
  </view>
</template>

<style scoped lang="less">
.invite-stats {
  display: flex;
  flex-direction: column;
  gap: 32rpx;

  &__grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16rpx;
    padding: 0 32rpx;

    &--trade {
      .invite-stats__tile:last-child {
        grid-column: 1 / -1;
      }
    }
  }

  &__tile {
    display: flex;
    flex-direction: column;
    gap: 8rpx;
    padding: 16rpx 32rpx;
    background: var(--v-bg-50);
  }
}
</style>
