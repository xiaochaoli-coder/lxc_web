<script setup lang="ts">
import type { EChartsOption } from 'echarts'
import type { AssetTrendPoint, TrendRange } from './types'
import dayjs from 'dayjs'
import { useAppStore } from '@/stores/app'
import { $b } from '@/utils'

const props = defineProps<{
  data: AssetTrendPoint[]
  loading: boolean
}>()

const range = defineModel<TrendRange>('range', { required: true })
const appStore = useAppStore()

const rangeOptions: Array<{ label: string, value: TrendRange }> = [
  { label: $t('devPortal.near7Days'), value: 7 },
  { label: $t('devPortal.near30Days'), value: 30 }
]

function formatSnapshotTime(value: string) {
  const timestamp = $b(value).toNumber()
  return dayjs(timestamp < 100000000000 ? timestamp * 1000 : timestamp).format('MM-DD')
}

const chartOption = computed<EChartsOption>(() => ({
  backgroundColor: 'transparent',
  grid: {
    top: 16,
    right: 0,
    bottom: 32,
    left: 48
  },
  tooltip: {
    trigger: 'axis',
    confine: true,
    valueFormatter: value => `${$b(value as string | number).toFormat(2, 1)} USDT`
  },
  xAxis: {
    type: 'category',
    boundaryGap: false,
    data: props.data.map(item => formatSnapshotTime(item.snapshotTime)),
    axisLine: { show: false },
    axisTick: { show: false },
    axisLabel: {
      color: appStore.semanticColor.text['500'],
      fontSize: 10
    }
  },
  yAxis: {
    type: 'value',
    scale: true,
    splitLine: { lineStyle: { color: appStore.semanticColor.border['50'] } },
    axisLine: { show: false },
    axisTick: { show: false },
    axisLabel: {
      color: appStore.semanticColor.text['500'],
      fontSize: 10,
      formatter: value => $b(value).toFormatKMB()
    }
  },
  series: [{
    type: 'line',
    smooth: true,
    showSymbol: false,
    data: props.data.map(item => $b(item.totalUsdt).toNumber()),
    lineStyle: { color: appStore.semanticColor.state['brand-1']['500'], width: 1 },
    itemStyle: { color: appStore.semanticColor.state['brand-1']['500'] },
    areaStyle: {
      color: {
        type: 'linear',
        x: 0,
        y: 0,
        x2: 0,
        y2: 1,
        colorStops: [
          { offset: 0, color: 'rgba(61, 106, 242, 0.28)' },
          { offset: 1, color: 'rgba(61, 106, 242, 0)' }
        ]
      }
    }
  }]
}))
</script>

<template>
  <view class="asset-trend-chart">
    <view class="asset-trend-chart__header">
      <text class="text-body-3b color-text-950">
        {{ $t('user.assetsChartTitle') }}
      </text>
      <view class="asset-trend-chart__ranges">
        <wd-button
          v-for="item in rangeOptions"
          :key="item.value"
          class="asset-trend-chart__range"
          size="small"
          :type="range === item.value ? 'primary' : 'info'"
          :variant="range === item.value ? undefined : 'plain'"
          :class="{ 'asset-trend-chart__range--inactive': range !== item.value }"
          @click="range = item.value"
        >
          {{ item.label }}
        </wd-button>
      </view>
    </view>
    <view class="asset-trend-chart__body">
      <v-Echarts v-if="props.data.length || props.loading" :option="chartOption" :watermark="false" class="asset-trend-chart__canvas" />
      <v-empty v-else />
    </view>
  </view>
</template>

<style scoped lang="less">
.asset-trend-chart {
  &__header,
  &__ranges {
    display: flex;
    align-items: center;
  }

  &__header {
    flex-direction: column;
    align-items: flex-start;
    gap: 32rpx;
  }

  &__ranges {
    gap: 32rpx;
  }

  :deep(.wd-button.asset-trend-chart__range--inactive) {
    color: var(--v-text-500);
    border-color: var(--v-border-200);
    background: var(--v-bg-000);
  }

  &__body {
    height: 480rpx;
    margin-top: 24rpx;
  }

  &__canvas {
    height: 100%;
  }
}
</style>
