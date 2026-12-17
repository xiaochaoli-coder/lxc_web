<script lang="ts" setup>
import type { ActivityCenterStatus } from '@valulu/api/activityCenter'
import { $t } from '@/utils'
import { buildActivityProgress } from '../utils/progress'
import ActivityBanner from './ActivityBanner.vue'
import BindingRewardCard from './BindingRewardCard.vue'
import TradingRewardCard from './TradingRewardCard.vue'

type ActivityTab = 'bind' | 'trade'

const props = defineProps<{
  status: ActivityCenterStatus
}>()

const emit = defineEmits<{
  refresh: []
}>()

const activeTab = ref<ActivityTab>('bind')

const config = computed(() => props.status.config ?? null)

const progress = computed(() => {
  if (!props.status.config)
    return null
  return buildActivityProgress({
    totalVolumeUsdt: props.status.totalVolumeUsdt,
    volumeUnitUsdt: props.status.config.volumeUnitUsdt,
    milestones: props.status.config.milestones ?? [],
    completedMilestoneCodes: props.status.completedMilestoneCodes ?? []
  })
})

const tabs = computed(() => [
  { key: 'bind' as const, label: $t('benefit.bindApiTab') },
  { key: 'trade' as const, label: $t('benefit.tradeRewardTitle') }
])

defineExpose({
  refresh: () => emit('refresh')
})
</script>

<template>
  <view class="activities flex flex-col gap-24rpx">
    <ActivityBanner />

    <template v-if="config && progress">
      <view class="activity-subtabs">
        <view
          v-for="tab in tabs"
          :key="tab.key"
          class="activity-subtabs__item"
          :class="activeTab === tab.key ? 'activity-subtabs__item--active text-caption-1b' : 'text-caption-1 color-text-500'"
          @click="activeTab = tab.key"
        >
          {{ tab.label }}
        </view>
      </view>

      <BindingRewardCard
        v-if="activeTab === 'bind'"
        :credit="config.bindingRewardCredit"
        :status="status.bindingRewardStatus"
      />
      <TradingRewardCard
        v-else
        :config="config"
        :total-volume-usdt="status.totalVolumeUsdt"
        :progress="progress"
        :member-tier="status.memberTier"
        :current-regular-reward-credit="status.currentRegularRewardCredit"
      />
    </template>

    <view v-else class="p-24rpx border-1px border-solid border-[var(--v-border-200)] text-caption-1 color-text-500">
      {{ $t('benefit.configUnavailable') }}
    </view>
  </view>
</template>

<style scoped lang="less">
.activities {
  width: 100%;
  min-width: 0;
}

.activity-subtabs {
  display: flex;
  align-items: center;
  gap: 48rpx;
  border-bottom: 1px solid var(--v-border-50);
}

.activity-subtabs__item {
  position: relative;
  padding-bottom: 16rpx;
}

.activity-subtabs__item--active {
  color: var(--v-text-brand-1);

  &::after {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 6rpx;
    background: var(--v-border-brand-1, var(--v-text-brand-1));
  }
}
</style>
