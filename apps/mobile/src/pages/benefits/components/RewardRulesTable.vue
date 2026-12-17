<script lang="ts" setup>
import type { ActivityCenterConfig, ActivityMilestone } from '@valulu/api/activityCenter'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'
import { formatWanLabel } from '../format'

const props = defineProps<{
  config: ActivityCenterConfig
}>()

const appStore = useAppStore()

const vipIcons = {
  normal: '/static/images/my/vip0.png',
  vip: '/static/images/my/vip2.png',
  svip: '/static/images/my/vip4.png'
}

function milestoneCellText(milestone: ActivityMilestone) {
  if (milestone.rewardType === 'SVIP_VOUCHER')
    return $t('benefit.milestoneSvipExtra', { n: milestone.rewardDurationDays ?? 0 })
  return $t('benefit.milestoneCreditExtra', { n: milestone.rewardAmount ?? 0 })
}

const volumeUnitLabel = computed(() => formatWanLabel(props.config.volumeUnitUsdt, appStore.locale))

const tierRows = computed(() => [
  {
    key: 'normal',
    icon: vipIcons.normal,
    label: $t('benefit.normalUser'),
    credit: props.config.normalRewardCredit
  },
  {
    key: 'vip',
    icon: vipIcons.vip,
    label: $t('benefit.vipUser'),
    credit: props.config.vipRewardCredit
  },
  {
    key: 'svip',
    icon: vipIcons.svip,
    label: $t('benefit.svipUser'),
    credit: props.config.svipRewardCredit
  }
])
</script>

<template>
  <view class="reward-rules">
    <text class="text-body-3b color-text-950">
      {{ $t('benefit.rewardRulesShort') }}
    </text>

    <scroll-view scroll-x class="reward-rules__scroll" :show-scrollbar="false">
      <view class="reward-rules__table">
        <view class="reward-rules__row reward-rules__head">
          <view class="reward-rules__cell reward-rules__cell--type text-caption-1 color-text-600">
            {{ $t('benefit.userType') }}
          </view>
          <view class="reward-rules__cell text-caption-1 color-text-600">
            {{ $t('benefit.baseRewardEveryShort', { n: volumeUnitLabel }) }}
          </view>
          <view
            v-for="milestone in config.milestones"
            :key="milestone.code"
            class="reward-rules__cell text-caption-1 color-text-600"
          >
            {{ $t('benefit.milestoneRewardAccum', { n: formatWanLabel(milestone.thresholdUsdt, appStore.locale) }) }}
          </view>
        </view>

        <view
          v-for="row in tierRows"
          :key="row.key"
          class="reward-rules__row"
        >
          <view class="reward-rules__cell reward-rules__cell--type flex items-center gap-8rpx">
            <image :src="row.icon" class="reward-rules__vip" mode="aspectFit" />
            <text class="text-caption-1 color-text-950">
              {{ row.label }}
            </text>
          </view>
          <view class="reward-rules__cell text-caption-1b color-text-brand-1">
            {{ $t('benefit.creditPointsTokenPlus', { n: row.credit }) }}
          </view>
          <view
            v-for="milestone in config.milestones"
            :key="`${row.key}-${milestone.code}`"
            class="reward-rules__cell text-caption-1 color-text-950"
          >
            {{ milestoneCellText(milestone) }}
          </view>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<style scoped lang="less">
.reward-rules {
  width: 100%;
  min-width: 0;
}

.reward-rules__scroll {
  margin-top: 24rpx;
  width: 100%;
}

.reward-rules__table {
  min-width: 100%;
  display: inline-flex;
  flex-direction: column;
  border: 1px solid var(--v-border-100);
}

.reward-rules__row {
  display: flex;
  min-width: 100%;
  gap: 32rpx;
}

.reward-rules__head {
  background: var(--v-bg-50, var(--v-border-50));
}

.reward-rules__cell {
  flex: 1;
  min-width: 264rpx;
  padding: 16rpx 32rpx;
  min-height: 96rpx;
  display: flex;
  align-items: center;
  border-bottom: 1px solid var(--v-border-100);
  box-sizing: border-box;
  white-space: nowrap;

  &--type {
    min-width: 240rpx;
    flex: 0 0 240rpx;
  }

  .reward-rules__row:last-child & {
    border-bottom: none;
  }
}

.reward-rules__vip {
  width: 48rpx;
  height: 48rpx;
  flex-shrink: 0;
}
</style>
