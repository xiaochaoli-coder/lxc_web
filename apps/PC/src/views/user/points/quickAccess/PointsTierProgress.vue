<script setup lang="ts">
import type { PointsTier } from './pointsTierHint'

interface Props {
  current?: number
  tiers?: PointsTier[]
}

const props = withDefaults(defineProps<Props>(), {
  current: 0,
  tiers: () => []
})

const sortedTiers = computed(() => [...props.tiers].sort((a, b) => a.requiredDays - b.requiredDays))
const maxRequiredDays = computed(() => Math.max(...sortedTiers.value.map(tier => tier.requiredDays), 1))
const ratio = computed(() => Math.min(1, Math.max(0, props.current / maxRequiredDays.value)))
</script>

<template>
  <div class="points-tier-progress">
    <div class="points-tier-progress__track">
      <div class="points-tier-progress__bar" :style="{ transform: `scaleX(${ratio})` }" />
      <span
        v-for="tier in sortedTiers"
        :key="`${tier.requiredDays}-${tier.rewardPoints}`"
        class="points-tier-progress__node"
        :class="props.current >= tier.requiredDays && 'points-tier-progress__node--reached'"
        :style="{ left: `${Math.min(100, (tier.requiredDays / maxRequiredDays) * 100)}%` }"
      />
    </div>
  </div>
</template>

<style scoped lang="less">
.points-tier-progress {
  width: 100%;
  height: 20px;
  display: flex;
  align-items: center;
}

.points-tier-progress__track {
  position: relative;
  width: 100%;
  height: 4px;
  background: var(--v-bg-200);
  overflow: visible;
}

.points-tier-progress__bar {
  position: absolute;
  inset: 0;
  transform-origin: left center;
  background: var(--v-state-success-500);
}

.points-tier-progress__node {
  position: absolute;
  top: 50%;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  transform: translate(-50%, -50%);
  background: var(--v-bg-dialog-000);
  border: 1px solid var(--v-border-200);

  &--reached {
    background: var(--v-state-success-500);
    border-color: var(--v-state-success-500);
  }
}
</style>
