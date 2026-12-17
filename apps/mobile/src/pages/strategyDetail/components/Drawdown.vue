<script setup lang="ts">
import type { StrategyDetailResult } from '@valulu/api/strategy'
import type { EChartsOption, TooltipComponentFormatterCallbackParams } from 'echarts'
import dayjs from 'dayjs'
import Echarts from '@/components/Echarts'
import { useAppStore } from '@/stores/app'
import { $b, $t } from '@/utils'

const props = defineProps<{ strategyDetail?: StrategyDetailResult }>()

const appStore = useAppStore()

const drawdownData = computed(() => (props.strategyDetail?.analytics?.drawdownCurve ?? [])
  .map(item => {
    const timestamp = Number(item.ts)
    const rate = $b(item.drawdownRate)
    if (!Number.isFinite(timestamp) || !rate.isFinite() || rate.lt(0)) return null
    return [timestamp * 1000, rate.times(-100).toNumber()] as [number, number]
  })
  .filter((item): item is [number, number] => item !== null)
  .sort(([first], [second]) => first - second))

function formatAxisPercentage(value: number) {
  return `${$b(value).toFixed(2).replace(/\.?0+$/, '')}%`
}

function formatTooltip(params: TooltipComponentFormatterCallbackParams) {
  const item = Array.isArray(params) ? params[0] : params
  if (!item || !Array.isArray(item.value)) return ''
  const timestamp = Number(item.value[0])
  const value = $b(String(item.value[1]))
  if (!Number.isFinite(timestamp) || !value.isFinite()) return ''
  return `${dayjs(timestamp).format('YYYY-MM-DD')}\n${item.marker ?? ''}${$t('strategy.drawdownDepth')}: ${value.abs().toFixed(2)}%`
}

const option = computed<EChartsOption>(() => {
  const error = appStore.semanticColor.state.error['500']
  const axisLabel = { color: appStore.semanticColor.text['500'], fontSize: 12, hideOverlap: true }
  return {
    animation: false,
    grid: { top: 12, right: 24, bottom: 4, left: 4 },
    tooltip: { trigger: 'axis', confine: true, formatter: formatTooltip },
    xAxis: {
      type: 'time',
      boundaryGap: [0, 0],
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { ...axisLabel, formatter: value => dayjs(value).format('YYYY/MM') }
    },
    yAxis: {
      type: 'value',
      max: 0,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { ...axisLabel, formatter: formatAxisPercentage },
      splitLine: { lineStyle: { color: appStore.semanticColor.border['50'] } }
    },
    series: [{
      type: 'line',
      data: drawdownData.value,
      showSymbol: drawdownData.value.length === 1,
      symbolSize: 8,
      lineStyle: { color: error, width: 2 },
      itemStyle: { color: error },
      areaStyle: { color: error, opacity: 0.16, origin: 0 }
    }]
  }
})
</script>

<template>
  <view class="section">
    <view class="text-caption-1b color-text-950">
      {{ $t('strategy.drawdownDepth') }}
    </view>
    <view class="chart-wrap mt-24rpx">
      <Echarts :option="option" :empty="drawdownData.length === 0" />
    </view>
  </view>
</template>

<style scoped lang="less">
.section {
  padding: 32rpx;
  border-bottom: 1px solid var(--v-border-200);
}
.chart-wrap {
  width: 100%;
  height: 520rpx;
}
</style>
