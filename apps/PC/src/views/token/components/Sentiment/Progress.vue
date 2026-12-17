<script setup lang="ts">
import PercentChange from '@/components/PercentChange'

withDefaults(defineProps<{ bullishRatio?: number, neutralRatio?: number, bearishRatio?: number, bullishRatioChance?: number, neutralRatioChance?: number, bearishRatioChance?: number }>(), {
  bullishRatio: 0,
  neutralRatio: 0,
  bearishRatio: 0,
  bullishRatioChangce: 0,
  neutralRatioChance: 0,
  bearishRatioChance: 0
})

function formatRatio(ratio: number) {
  const fixed = $b(ratio).times(100).toFixed(2)
  return `${fixed.replace(/\.?0+$/, '')}%`
}
</script>

<template>
  <div class="flex items-center gap-4px text-caption-2b">
    <div class="flex-basis-50px" :style="{ flexGrow: bullishRatio }">
      <div class="h-16px bg-state-success-500" />
      <div class="mt-2px flex flex-col items-start">
        <div>{{ $t('signal.long') }}</div>
        <div class="flex items-center gap-4px">
          {{ formatRatio(bullishRatio) }}
          <PercentChange v-if="bullishRatioChance" :percent="bullishRatioChance" />
        </div>
      </div>
    </div>
    <div class="flex-basis-50px" :style="{ flexGrow: neutralRatio }">
      <div class="h-16px bg-state-warning-500" />
      <div class="mt-2px flex flex-col items-start">
        <div>{{ $t('signal.neutral2') }}</div>
        <div class="flex items-center gap-4px">
          {{ formatRatio(neutralRatio) }}
          <PercentChange v-if="neutralRatioChance" :percent="neutralRatioChance" />
        </div>
      </div>
    </div>
    <div class="flex-basis-50px" :style="{ flexGrow: bearishRatio }">
      <div class="h-16px bg-state-error-500" />
      <div class="mt-2px flex flex-col items-start">
        <div>{{ $t('signal.short') }}</div>
        <div class="flex items-center gap-4px">
          {{ formatRatio(bearishRatio) }}
          <PercentChange v-if="bearishRatioChance" :percent="bearishRatioChance" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="less"></style>
