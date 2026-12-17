<script lang="ts" setup>
import type { ActivityCenterConfig, ActivityMemberTier } from '@valulu/api/activityCenter'
import type { ActivityProgressView } from '../utils/progress'
import { LocaleType } from '@valulu/enums'
import { useAppStore } from '@/stores/app'
import { ACTIVITY_ROUTES } from '../constants'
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

function formatVolume(value: number) {
  return $b(value).toFormat(0)
}

/** 阈值展示：中文整万用「N 万/萬」，否则千分位 */
function formatWanLabel(value: number) {
  if (value >= 10000 && value % 10000 === 0) {
    const amount = $b(value).div(10000).toFormat(0)
    if (appStore.locale === LocaleType.ZH_CN)
      return `${amount} 万`
    if (appStore.locale === LocaleType.ZH_TW)
      return `${amount} 萬`
  }
  return formatVolume(value)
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
    .map(item => formatWanLabel(Number(item.thresholdUsdt) || 0))
    .filter(Boolean)
    .join(' / ')
  return $t('benefit.tradeRewardTip', {
    n: formatWanLabel(props.config.volumeUnitUsdt),
    milestones: milestones || '—'
  })
})
</script>

<template>
  <div class="trade-card relative flex flex-col gap-16px p-16px bg-[var(--v-bg-000)]">
    <img class="trade-card__gift" src="@/assets/images/benefits/Gift.png" alt="">

    <div class="relative z-1 flex flex-col gap-32px">
      <div class="flex items-start justify-between gap-16px">
        <div class="flex flex-col gap-32px min-w-0">
          <div class="flex items-center gap-16px flex-wrap">
            <div class="flex items-center gap-8px">
              <div class="card-no text-body-3b color-text-brand-1 flex items-center justify-center shrink-0">
                02
              </div>
              <h2 class="text-body-1b color-text-950">
                {{ $t('benefit.tradeRewardTitle') }}
              </h2>
            </div>
            <div class="tag text-caption-1b color-text-brand-1 px-8px h-32px flex items-center">
              {{ $t('benefit.tradeRewardTag') }}
            </div>
          </div>
          <div class="flex items-center gap-12px">
            <t-button variant="outline" theme="primary" @click="router.push(ACTIVITY_ROUTES.myTrade)">
              {{ $t('benefit.myTrade') }}
            </t-button>
            <t-button variant="outline" theme="primary" @click="router.push(ACTIVITY_ROUTES.tokenDetail)">
              {{ $t('benefit.tokenDetail') }}
            </t-button>
          </div>
        </div>
      </div>

      <div class="trade-card__stats">
        <div class="stat-item">
          <p class="text-caption-1b color-text-950 mb-4px">
            {{ $t('benefit.totalVolume') }}
          </p>
          <div class="flex items-end gap-4px">
            <span class="text-headline-4 color-text-brand-1">{{ formatVolume(totalVolumeUsdt) }}</span>
            <span class="text-caption-1 color-text-500 pb-4px">{{ $t('benefit.usdt') }}</span>
          </div>
        </div>

        <div class="stat-item stat-item--split">
          <div class="stat-item__col">
            <p class="text-caption-1b color-text-950 mb-4px">
              {{ $t('benefit.nextRegularReward') }}
            </p>
            <div class="flex items-end gap-4px h-40px">
              <span class="text-headline-4 color-text-brand-1">+ {{ baseRewardCredit }}</span>
              <span class="text-caption-1 color-text-500 pb-4px">{{ $t('benefit.token') }}</span>
            </div>
          </div>
          <div class="stat-item__col">
            <p class="text-caption-1 color-text-950 mb-4px">
              {{ $t('benefit.taskGoal') }}
            </p>
            <div class="flex items-end gap-4px h-40px">
              <span class="text-body-2b color-text-950">{{ formatVolume(progress.nextRegularThreshold) }}</span>
              <span class="text-caption-1 color-text-500 pb-4px">{{ $t('benefit.usdt') }}</span>
            </div>
          </div>
        </div>

        <div class="stat-item stat-item--split">
          <div class="stat-item__col">
            <p class="text-caption-1b color-text-950 mb-4px">
              {{ $t('benefit.nextMilestoneReward') }}
            </p>
            <div class="flex items-end gap-4px h-40px">
              <template v-if="nextMilestoneReward">
                <span class="text-headline-4 color-text-brand-1">+ {{ nextMilestoneReward.value }}</span>
                <span class="text-caption-1 color-text-500 pb-4px">{{ nextMilestoneReward.unit }}</span>
              </template>
              <span v-else class="text-headline-4 color-text-brand-1">—</span>
            </div>
          </div>
          <div class="stat-item__col">
            <p class="text-caption-1 color-text-950 mb-4px">
              {{ $t('benefit.taskGoal') }}
            </p>
            <div class="flex items-end gap-4px h-40px">
              <template v-if="progress.nextMilestone">
                <span class="text-body-2b color-text-950">{{ formatVolume(progress.nextMilestone.milestone.thresholdUsdt) }}</span>
                <span class="text-caption-1 color-text-500 pb-4px">{{ $t('benefit.usdt') }}</span>
              </template>
              <span v-else class="text-body-2b color-text-950">—</span>
            </div>
          </div>
        </div>
      </div>

      <ProgressTrack
        :progress="progress"
        :total-volume-usdt="totalVolumeUsdt"
        :base-reward-credit="baseRewardCredit"
      />

      <RewardRulesTable :config="config" />

      <TipBar :text="tipText" />
    </div>
  </div>
</template>

<style scoped lang="less">
.trade-card {
  overflow: hidden;
  border: 1px solid var(--v-border-200);

  &__gift {
    position: absolute;
    top: 0;
    right: 16px;
    width: 128px;
    height: 128px;
    object-fit: contain;
    pointer-events: none;
    z-index: 0;
  }

  &__stats {
    display: grid;
    grid-template-columns: minmax(0, 272fr) minmax(0, 335fr) minmax(0, 317fr);
    gap: 20px;
  }
}

.card-no {
  width: 32px;
  height: 32px;
  background: var(--v-bg-brand-1-light);
}

.tag {
  background: var(--v-bg-brand-1-light);
}

.stat-item {
  padding: 16px;
  background: var(--v-bg-brand-1-light);
  min-width: 0;

  &--split {
    display: flex;
    gap: 20px;
  }

  &__col {
    flex: 1;
    min-width: 0;
  }
}
</style>
