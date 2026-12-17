<script setup lang="ts">
import type { StrategyDetailResult } from '@valulu/api/strategy'
import type {
  EChartsOption,
  TooltipComponentFormatterCallbackParams
} from 'echarts'
import dayjs from 'dayjs'
import * as echarts from 'echarts'
import Echarts from '@/components/Echarts/index.vue'
import Empty from '@/components/Empty'
import { useAppStore } from '@/stores/app'
import { $b } from '@/utils'

interface Props {
  strategyDetail?: StrategyDetailResult
}

type DrawdownChartPoint = [timestamp: number, drawdownPercent: number]

const props = defineProps<Props>()
const appStore = useAppStore()

const drawdownData = computed<DrawdownChartPoint[]>(() => {
  const points: DrawdownChartPoint[] = []

  for (const item of props.strategyDetail?.analytics?.drawdownCurve ?? []) {
    const timestamp = Number(item.ts)
    const drawdownRate = $b(item.drawdownRate)

    if (!Number.isFinite(timestamp) || !drawdownRate.isFinite() || drawdownRate.lt(0)) continue

    points.push([timestamp * 1000, drawdownRate.times(-100).toNumber()])
  }

  return points.sort(
    ([firstTimestamp], [secondTimestamp]) => firstTimestamp - secondTimestamp
  )
})

function formatAxisPercentage(value: number) {
  const percentage = $b(value).toFixed(2).replace(/\.?0+$/, '')
  return `${percentage}%`
}

function formatTooltip(params: TooltipComponentFormatterCallbackParams) {
  const item = Array.isArray(params) ? params[0] : params
  const value = item?.value
  if (!Array.isArray(value)) return ''

  const timestamp = Number(value[0])
  const drawdownPercent = $b(String(value[1]))
  if (!Number.isFinite(timestamp) || !drawdownPercent.isFinite()) return ''

  return [
    dayjs(timestamp).format('YYYY-MM-DD'),
    `${item.marker ?? ''}${$t('strategy.drawdownDepth')}: ${drawdownPercent.abs().toFixed(2)}%`
  ].join('<br/>')
}

const option = computed<EChartsOption>(() => {
  const errorColor = appStore.semanticColor.state.error['500']

  return {
    animation: false,
    grid: { top: 8, right: 0, bottom: 0, left: 0 },
    tooltip: { trigger: 'axis', confine: true, formatter: formatTooltip },
    xAxis: {
      type: 'time',
      boundaryGap: [0, 0],
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { margin: 12, color: appStore.semanticColor.text['500'], fontSize: 12, hideOverlap: true, formatter: value => dayjs(Number(value)).format('YYYY/MM/DD') }
    },
    yAxis: {
      type: 'value',
      max: 0,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { margin: 12, color: appStore.semanticColor.text['500'], fontSize: 12, formatter: formatAxisPercentage },
      splitLine: { lineStyle: { color: appStore.semanticColor.border['50'], width: 1 } }
    },
    series: [{
      name: $t('strategy.drawdownDepth'),
      type: 'line',
      data: drawdownData.value,
      showSymbol: drawdownData.value.length === 1,
      symbolSize: 8,
      smooth: false,
      connectNulls: false,
      lineStyle: { color: errorColor, width: 2 },
      itemStyle: { color: errorColor },
      areaStyle: { origin: 0, color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
        { offset: 0, color: echarts.color.modifyAlpha(errorColor, 0) },
        { offset: 1, color: echarts.color.modifyAlpha(errorColor, 0.3) }
      ]) }
    }]
  }
})
</script>

<template>
  <div class="p-20px b-solid b-1px border-border-200 flex flex-col">
    <div class="text-body-3b color-text-950">
      {{ $t('strategy.drawdownDepth') }}
    </div>
    <div class="mt-16px flex-1 min-h-0">
      <Empty v-if="drawdownData.length === 0" />
      <Echarts v-else :option />
    </div>
  </div>
</template>
