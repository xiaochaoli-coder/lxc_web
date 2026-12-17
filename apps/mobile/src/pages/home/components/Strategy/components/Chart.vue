<script setup lang="ts">
import type { StrategyPageSummary } from '@valulu/api/strategy'
import type { EChartsOption } from 'echarts'
import Echarts from '@/components/Echarts'
import { useAppStore } from '@/stores/app'
import { $b } from '@/utils'
import { getStrategyCagr } from '../utils'

const props = defineProps<{ strategy: StrategyPageSummary }>()

type ChartPoint = [number, number]

const appStore = useAppStore()

function normalize(items: StrategyPageSummary['trend']['backtest']) {
  return items
    .map<ChartPoint>(item => [Number(item.ts), $b(item.nav).toNumber()])
    .filter(([timestamp, nav]) => Number.isFinite(timestamp) && Number.isFinite(nav))
    .sort((first, second) => first[0] - second[0])
}

const backtestData = computed(() => normalize(props.strategy.trend.backtest))
const liveData = computed(() => normalize(props.strategy.trend.live))
const hasData = computed(() => backtestData.value.length > 0 || liveData.value.length > 0)

const option = computed<EChartsOption>(() => {
  const cagr = getStrategyCagr(props.strategy)
  const color = cagr == null
    ? appStore.semanticColor.text['500']
    : $b(cagr).gte(0)
      ? appStore.semanticColor.state.success['500']
      : appStore.semanticColor.state.error['500']

  return {
    animation: false,
    grid: { top: 4, right: 0, bottom: 4, left: 0 },
    xAxis: { type: 'time', show: false },
    yAxis: { type: 'value', show: false, scale: true },
    series: [
      {
        type: 'line',
        data: backtestData.value,
        silent: true,
        showSymbol: backtestData.value.length === 1,
        symbolSize: 6,
        lineStyle: { color, width: 1.5, type: 'dashed' },
        itemStyle: { color },
        areaStyle: { color, opacity: 0.12 }
      },
      {
        type: 'line',
        data: liveData.value,
        silent: true,
        showSymbol: liveData.value.length === 1,
        symbolSize: 6,
        lineStyle: { color, width: 1.5 },
        itemStyle: { color },
        areaStyle: { color, opacity: 0.16 }
      }
    ]
  }
})
</script>

<template>
  <Echarts v-if="hasData" class="strategy-chart" :option="option" />
  <view v-else class="strategy-chart strategy-chart--empty color-text-300">
    --
  </view>
</template>

<style scoped lang="less">
.strategy-chart {
  width: 100%;
  height: 128rpx;

  &--empty {
    display: flex;
    align-items: center;
    justify-content: center;
  }
}
</style>
