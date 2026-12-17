<script lang="ts" setup>
import type { ActivityCenterStatus } from '@valulu/api/activityCenter'
import ActivityBanner from './components/ActivityBanner.vue'
import BindingRewardCard from './components/BindingRewardCard.vue'
import TradingRewardCard from './components/TradingRewardCard.vue'
import { buildActivityProgress } from './utils/progress'

const props = defineProps<{
  status: ActivityCenterStatus
}>()

const emit = defineEmits<{
  refresh: []
}>()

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

defineExpose({
  refresh: () => emit('refresh')
})
</script>

<template>
  <div class="activities flex flex-col gap-24px">
    <ActivityBanner />

    <template v-if="config && progress">
      <BindingRewardCard
        :credit="config.bindingRewardCredit"
        :status="status.bindingRewardStatus"
      />
      <TradingRewardCard
        :config="config"
        :total-volume-usdt="status.totalVolumeUsdt"
        :progress="progress"
        :member-tier="status.memberTier"
        :current-regular-reward-credit="status.currentRegularRewardCredit"
      />
    </template>

    <template v-else>
      <div class="p-24px border-1px border-solid border-[var(--v-border-200)] text-body-3 color-text-500">
        {{ $t('benefit.configUnavailable') }}
      </div>
    </template>
  </div>
</template>

<style scoped lang="less">
.activities {
  width: 100%;
  min-width: 0;
}
</style>
