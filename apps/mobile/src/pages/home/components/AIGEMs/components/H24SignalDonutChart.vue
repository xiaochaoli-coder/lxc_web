<script setup lang="ts">
import type { TokenMarketH24Summary } from '@valulu/api/ai'
import { useAppStore } from '@/stores/app'
import { buildH24PieOption, buildH24SignalSegments, formatH24Ratio } from '../tokenMarketH24Summary'

interface Props {
  summary: TokenMarketH24Summary
}

const props = defineProps<Props>()

const appStore = useAppStore()

const signalColors = computed(() => ({
  buy: appStore.semanticColor.state.success['500'],
  hold: appStore.semanticColor.state.yellow['500'],
  sell: appStore.semanticColor.state.error['500']
}))

const pieOption = computed(() => buildH24PieOption(props.summary, signalColors.value))

const signalSegments = computed(() => buildH24SignalSegments(props.summary, signalColors.value))
</script>

<template>
  <view class="h24-signal-distribution">
    <view class="h24-signal-distribution__chart">
      <v-Echarts :option="pieOption" :watermark="false" style="width: 188rpx; height: 188rpx" />
    </view>
    <view class="h24-signal-distribution__bars">
      <template v-for="segment in signalSegments" :key="segment.key">
        <text class="h24-signal-distribution__bar-label">
          {{ segment.label }}
        </text>
        <view class="h24-signal-distribution__bar-track">
          <view
            class="h24-signal-distribution__bar-fill"
            :style="{
              width: `${segment.ratio}%`,
              backgroundColor: segment.color,
            }"
          />
        </view>
        <text class="h24-signal-distribution__bar-value">
          {{ formatH24Ratio(segment.ratio) }}
        </text>
      </template>
    </view>
  </view>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

.h24-signal-distribution {
  width: 100%;
  align-self: stretch;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 16rpx;

  &__chart {
    display: flex;
    justify-content: center;
    flex-shrink: 0;
    height: 188rpx;
    overflow: hidden;
  }

  &__bars {
    width: 100%;
    display: grid;
    grid-template-columns: max-content 1fr max-content;
    column-gap: 8rpx;
    row-gap: 8rpx;
    align-items: center;
  }

  &__bar-label {
    white-space: nowrap;
    .text-caption-2();
    color: var(--v-text-950);
  }

  &__bar-track {
    min-width: 0;
    height: 12rpx;
    overflow: hidden;
    background: var(--v-bg-000);
  }

  &__bar-fill {
    height: 12rpx;
    min-width: 0;
    max-width: 100%;
  }

  &__bar-value {
    white-space: nowrap;
    text-align: right;
    .text-caption-2();
    color: var(--v-text-950);
  }
}
</style>
