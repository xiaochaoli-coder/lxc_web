<script lang="ts" setup>
import type { TokenMarketH24Summary } from '@valulu/api/ai'
// import CoinImage from '@/components/CoinImage'
import { useAppStore } from '@/stores/app'
import {
  buildH24ConicGradient,
  buildH24SignalSegments,
  formatH24Ratio
} from './tokenMarketH24Summary'

interface Props {
  summary: TokenMarketH24Summary
  coinIcon?: string
  /** 单币展示时图表块整体水平居中 */
  centered?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  centered: false
})

const appStore = useAppStore()

const signalColors = computed(() => ({
  long: appStore.semanticColor.state.success['500'],
  sideways: appStore.semanticColor.state.warning['500'],
  short: appStore.semanticColor.state.error['500']
}))

const signalSegments = computed(() => buildH24SignalSegments(props.summary, signalColors.value))

const conicGradient = computed(() => buildH24ConicGradient(signalSegments.value))
</script>

<template>
  <div
    class="h24-signal-donut-chart flex items-center gap-12px"
    :class="props.centered && 'h24-signal-donut-chart--centered'"
  >
    <div class="h24-signal-donut-chart__ring" :style="{ background: conicGradient }">
      <div class="h24-signal-donut-chart__hole flex items-center justify-center">
        <!-- <CoinImage :src="props.coinIcon" size="16" /> -->
      </div>
    </div>
    <div class="h24-signal-donut-chart__legend flex flex-col gap-4px">
      <div
        v-for="segment in signalSegments"
        :key="segment.key"
        class="h24-signal-donut-chart__legend-row flex items-center gap-4px"
      >
        <span
          class="h24-signal-donut-chart__swatch shrink-0"
          :style="{ background: segment.color }"
        />
        <span class="text-caption-2 shrink-0" :style="{ color: segment.color }">{{ segment.label }}</span>
        <div class="h24-signal-donut-chart__bar-track flex-1 min-w-0">
          <span
            class="h24-signal-donut-chart__bar-fill"
            :style="{ width: `${segment.ratio}%`, background: segment.color }"
          />
        </div>
        <span class="text-caption-2 color-text-500 shrink-0">{{ formatH24Ratio(segment.ratio) }}</span>
      </div>
    </div>
  </div>
</template>

<style lang="less" scoped>
.h24-signal-donut-chart {
  width: 100%;
  flex-shrink: 0;

  &--centered {
    width: auto;
    align-self: center;

    .h24-signal-donut-chart__legend {
      flex: 0 0 auto;
      min-width: 120px;
    }
  }

  &__ring {
    width: 80px;
    height: 80px;
    border-radius: 50%;
    position: relative;
    flex-shrink: 0;
  }

  &__hole {
    position: absolute;
    inset: 12px;
    border-radius: 50%;
    background: var(--v-bg-50);
  }

  &__legend {
    min-width: 0;
    flex: 1;
  }

  &__legend-row {
    line-height: 1.5;
  }

  &__swatch {
    width: 8px;
    height: 8px;
  }

  &__bar-track {
    height: 4px;
    background: var(--v-border-200);
    overflow: hidden;
  }

  &__bar-fill {
    display: block;
    height: 100%;
    min-width: 0;
  }
}
</style>
