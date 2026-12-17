<script lang="ts" setup>
import type { ActivityCenterConfig, ActivityMilestone } from '@valulu/api/activityCenter'
import { LocaleType } from '@valulu/enums'
import { useAppStore } from '@/stores/app'

const props = defineProps<{
  config: ActivityCenterConfig
}>()

const appStore = useAppStore()

const vipIcons = {
  normal: new URL('@/assets/images/user/vip/vip0.png', import.meta.url).href,
  vip: new URL('@/assets/images/user/vip/vip2.png', import.meta.url).href,
  svip: new URL('@/assets/images/user/vip/vip4.png', import.meta.url).href
}

function formatVolume(value: number) {
  return $b(value).toFormat(0)
}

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

function milestoneCellText(milestone: ActivityMilestone) {
  if (milestone.rewardType === 'SVIP_VOUCHER')
    return $t('benefit.milestoneSvipExtra', { n: milestone.rewardDurationDays ?? 0 })
  return $t('benefit.milestoneCreditExtra', { n: milestone.rewardAmount ?? 0 })
}

const vipBonus = computed(() => props.config.vipRewardCredit - props.config.normalRewardCredit)
const svipBonus = computed(() => props.config.svipRewardCredit - props.config.normalRewardCredit)

const volumeUnitLabel = computed(() => formatWanLabel(props.config.volumeUnitUsdt))
</script>

<template>
  <div class="reward-rules">
    <div class="flex items-center gap-12px mb-12px">
      <h3 class="text-caption-1b color-text-950">
        {{ $t('benefit.rewardRulesTitle') }}
      </h3>
      <span class="text-caption-2 color-text-500">
        {{ $t('benefit.rewardRulesSub') }}
      </span>
    </div>

    <div class="reward-rules__table border-1px border-solid border-[var(--v-border-100)]">
      <div class="reward-rules__row reward-rules__head">
        <div class="reward-rules__cell text-caption-1b color-text-600">
          {{ $t('benefit.tradeVolumeTarget') }}
        </div>
        <div class="reward-rules__cell flex items-center gap-8px text-caption-1b color-text-600">
          <img :src="vipIcons.normal" alt="" class="w-16px h-16px">
          {{ $t('benefit.normalUserReward') }}
        </div>
        <div class="reward-rules__cell flex items-center gap-8px text-caption-1b color-text-600">
          <img :src="vipIcons.vip" alt="" class="w-24px h-24px">
          {{ $t('benefit.vipUserReward') }}
        </div>
        <div class="reward-rules__cell flex items-center gap-8px text-caption-1b color-text-600">
          <img :src="vipIcons.svip" alt="" class="w-24px h-24px">
          {{ $t('benefit.svipUserReward') }}
        </div>
      </div>

      <div class="reward-rules__row">
        <div class="reward-rules__cell text-caption-1 color-text-950">
          {{ $t('benefit.baseRewardEvery', { n: volumeUnitLabel }) }}
        </div>
        <div class="reward-rules__cell text-caption-1 color-text-950">
          {{ $t('benefit.creditPointsToken', { n: config.normalRewardCredit }) }}
        </div>
        <div class="reward-rules__cell text-caption-1 color-text-950">
          <i18n-t keypath="benefit.creditWithBonusToken" tag="span" class="text-caption-1b">
            <template #n>
              {{ config.vipRewardCredit }}
            </template>
            <template #bonusText>
              <span class="color-text-brand-1">{{ $t('benefit.creditBonusPart', { tier: 'VIP', bonus: vipBonus }) }}</span>
            </template>
          </i18n-t>
        </div>
        <div class="reward-rules__cell text-caption-1 color-text-950">
          <i18n-t keypath="benefit.creditWithBonusToken" tag="span" class="text-caption-1b">
            <template #n>
              {{ config.svipRewardCredit }}
            </template>
            <template #bonusText>
              <span class="color-text-brand-1">{{ $t('benefit.creditBonusPart', { tier: 'SVIP', bonus: svipBonus }) }}</span>
            </template>
          </i18n-t>
        </div>
      </div>

      <div
        v-for="milestone in config.milestones"
        :key="milestone.code"
        class="reward-rules__row"
      >
        <div class="reward-rules__cell flex items-center gap-4px text-caption-1 color-text-950">
          <v-svg-icon
            icon="Gift"
            size="20px"
            :color="appStore.semanticColor.icon['brand-1']"
            class="shrink-0"
          />
          {{ $t('benefit.milestoneRewardReached', { n: formatWanLabel(milestone.thresholdUsdt) }) }}
        </div>
        <div
          v-for="col in 3"
          :key="`${milestone.code}-${col}`"
          class="reward-rules__cell text-caption-1 color-text-950"
        >
          {{ milestoneCellText(milestone) }}
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="less">
.reward-rules {
  &__table {
    width: 100%;
    overflow: hidden;
  }

  &__row {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }

  &__head {
    background: var(--v-bg-50, var(--v-border-50));
  }

  &__cell {
    padding: 8px 16px;
    min-height: 40px;
    display: flex;
    align-items: center;
    border-bottom: 1px solid var(--v-border-100);

    .reward-rules__row:last-child & {
      border-bottom: none;
    }
  }
}
</style>
