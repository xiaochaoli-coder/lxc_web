<script lang="ts" setup>
import type { ActivityCenterConfig, ActivityMemberTier } from '@valulu/api/activityCenter'
import type { ActivityProgressView } from '../utils/progress'
import { useQueue } from '@wot-ui/ui'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'
import { ACTIVITY_ROUTES } from '../constants'
import { formatProgressTick, formatWanLabel } from '../format'
import ProgressTrack from './ProgressTrack.vue'
import RewardRulesTable from './RewardRulesTable.vue'
import TipBar from './TipBar.vue'

const props = defineProps<{
  config: ActivityCenterConfig
  totalVolumeUsdt: number
  progress: ActivityProgressView
  memberTier: ActivityMemberTier
  currentRegularRewardCredit: number | null
}>()

const router = useRouter()
const appStore = useAppStore()
const { closeOutside } = useQueue()

function formatGoal(value: number) {
  return formatWanLabel(value, appStore.locale)
}

/** 按结算身份取常规档基础奖励点数 */
const baseRewardCredit = computed(() => {
  if (props.currentRegularRewardCredit != null)
    return Number(props.currentRegularRewardCredit) || 0
  switch (props.memberTier) {
    case 'VIP':
      return props.config.vipRewardCredit
    case 'SVIP':
      return props.config.svipRewardCredit
    default:
      return props.config.normalRewardCredit
  }
})

const nextMilestoneReward = computed(() => {
  const milestone = props.progress.nextMilestone?.milestone
  if (!milestone)
    return null
  if (milestone.rewardType === 'SVIP_VOUCHER') {
    return {
      value: milestone.rewardDurationDays ?? 0,
      unit: $t('benefit.svipDaysUnit')
    }
  }
  return {
    value: milestone.rewardAmount ?? 0,
    unit: $t('benefit.token')
  }
})

const tipText = computed(() => {
  const milestones = (props.config.milestones ?? [])
    .map(item => formatWanLabel(Number(item.thresholdUsdt) || 0, appStore.locale))
    .filter(Boolean)
    .join(' / ')
  return $t('benefit.tradeRewardTip', {
    n: formatWanLabel(props.config.volumeUnitUsdt, appStore.locale),
    milestones: milestones || '—'
  })
})

function goMyTrade() {
  router.push({ path: ACTIVITY_ROUTES.myTrade, query: { tab: 'history' } })
}

function goTokenDetail() {
  router.push(ACTIVITY_ROUTES.tokenDetail)
}
</script>

<template>
  <view class="trade-card relative flex flex-col gap-24rpx" @click="closeOutside">
    <image class="trade-card__gift" src="/static/images/benefits/gift-bg.png" mode="aspectFit" />

    <view class="relative z-1 flex flex-col gap-16rpx">
      <view class="flex flex-col gap-8rpx pr-140rpx">
        <text class="text-body-3b color-text-950">
          {{ $t('benefit.tradeRewardTitle') }}
        </text>
        <text class="text-caption-2 color-text-500">
          {{ $t('benefit.tradeRewardTag') }}
        </text>
      </view>
    </view>
    <view class="flex items-center justify-between">
      <view class="mt-8rpx">
        <view class="text-caption-2 color-text-500">
          {{ $t('benefit.totalVolume') }}
        </view>
        <text class="text-body-2b color-text-brand-1">
          {{ formatProgressTick(totalVolumeUsdt) }}
        </text>
        <text class="text-caption-2 color-text-500 pl-8rpx">
          {{ $t('benefit.usdt') }}
        </text>
      </view>
      <view class="flex items-center gap-32rpx">
        <text class="text-caption-2 color-text-500" @click="goMyTrade">
          {{ $t('benefit.myTrade') }}
          <v-svg-icon icon="TaillessLineArrowRight1" size="24rpx" :color="appStore.semanticColor.icon['500']" />
        </text>
        <text class="text-caption-2 color-text-500 pb-4rpx" @click="goTokenDetail">
          {{ $t('benefit.tokenDetail') }}
          <v-svg-icon icon="TaillessLineArrowRight1" size="24rpx" :color="appStore.semanticColor.icon['500']" />
        </text>
      </view>
    </view>
    <view class="trade-card__stats">
      <view class="stat-item">
        <text class="text-caption-2 color-text-500">
          {{ $t('benefit.nextRegularReward') }}
        </text>
        <view class="flex items-end gap-8rpx mt-8rpx">
          <text class="text-body-2b color-text-brand-1">
            + {{ baseRewardCredit }}
          </text>
          <text class="text-caption-2 color-text-500 pb-8rpx">
            {{ $t('benefit.token') }}
          </text>
        </view>
        <text class="text-caption-2 color-text-950 mt-8rpx">
          <text class="color-text-500">
            {{ $t('benefit.tradeVolumeTarget') }}
          </text>
          {{ formatProgressTick(progress.nextRegularThreshold) }} {{ $t('benefit.usdt') }}
        </text>
      </view>

      <view class="stat-item">
        <text class="text-caption-2 color-text-500">
          {{ $t('benefit.nextMilestoneReward') }}
        </text>
        <view class="flex items-end gap-8rpx mt-8rpx min-h-56rpx">
          <template v-if="nextMilestoneReward">
            <text class="text-body-2b color-text-brand-1">
              + {{ nextMilestoneReward.value }}
            </text>
            <text class="text-caption-2 color-text-500 pb-8rpx">
              {{ nextMilestoneReward.unit }}
            </text>
          </template>
          <text v-else class="text-body-2b color-text-brand-1">
            —
          </text>
        </view>
        <text class="text-caption-2 color-text-950 mt-8rpx">
          <template v-if="progress.nextMilestone">
            <text class="color-text-500">
              {{ $t('benefit.tradeVolumeTarget') }}
            </text>
            {{ formatProgressTick(progress.nextMilestone.milestone.thresholdUsdt) }} {{ $t('benefit.usdt') }}
          </template>
          <template v-else>
            {{ $t('benefit.tradeVolumeTarget') }} —
          </template>
        </text>
      </view>
    </view>

    <ProgressTrack
      :progress="progress"
      :total-volume-usdt="totalVolumeUsdt"
      :base-reward-credit="baseRewardCredit"
    />

    <RewardRulesTable :config="config" />

    <TipBar :text="tipText" />
  </view>
</template>

<style scoped lang="less">
.trade-card {
  min-width: 0;

  &__gift {
    position: absolute;
    top: -24rpx;
    right: 0;
    width: 140rpx;
    height: 140rpx;
    pointer-events: none;
    z-index: 0;
  }

  &__stats {
    display: flex;
    gap: 16rpx;
  }
}

.stat-item {
  flex: 1;
  min-width: 0;
}
</style>
