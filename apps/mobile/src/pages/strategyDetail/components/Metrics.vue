<script setup lang="ts">
import type { StrategyDetailResult } from '@valulu/api/strategy'
import type {
  EChartsOption,
  TooltipComponentFormatterCallbackParams
} from 'echarts'
import dayjs from 'dayjs'
import Echarts from '@/components/Echarts'
import { useAppStore } from '@/stores/app'
import { $b, $t } from '@/utils'
import { normalizeReturnCurve } from '../utils'

const props = defineProps<{ strategyDetail?: StrategyDetailResult }>()

type ReturnRange = '7d' | '30d' | 'all'
type NullablePoint = [number, number | null]

const appStore = useAppStore()
const timeRange = ref<ReturnRange>('all')
const timeRangeOptions = computed(() => [
  { label: $t('strategy.last7Days'), value: '7d' as const },
  { label: $t('strategy.last30Days'), value: '30d' as const },
  { label: $t('common.all'), value: 'all' }
])

const returnData = computed(() =>
  normalizeReturnCurve(
    props.strategyDetail?.analytics?.curves[timeRange.value]?.returnCurve ?? []
  )
)

const coloredReturnData = computed(() => {
  const positive: NullablePoint[] = []
  const negative: NullablePoint[] = []
  returnData.value.forEach((point, index) => {
    const previous = returnData.value[index - 1]
    if (previous && previous[1] * point[1] < 0) {
      const ratio
        = Math.abs(previous[1]) / (Math.abs(previous[1]) + Math.abs(point[1]))
      const timestamp = previous[0] + (point[0] - previous[0]) * ratio
      positive.push([timestamp, 0])
      negative.push([timestamp, 0])
    }
    if (point[1] > 0) {
      positive.push(point)
      negative.push([point[0], null])
    } else if (point[1] < 0) {
      positive.push([point[0], null])
      negative.push(point)
    } else {
      positive.push(point)
      negative.push(point)
    }
  })
  return { positive, negative }
})

function formatAxisPercentage(value: number) {
  return `${$b(value)
    .toFixed(2)
    .replace(/\.?0+$/, '')}%`
}

function handleTimeRangeChange(value: ReturnRange) {
  timeRange.value = value
}

function formatTooltip(params: TooltipComponentFormatterCallbackParams) {
  const list = Array.isArray(params) ? params : [params]
  const item = list.find(
    item => Array.isArray(item?.value) && item.value[1] != null
  )
  if (!item || !Array.isArray(item.value)) return ''
  const timestamp = Number(item.value[0])
  const value = $b(String(item.value[1]))
  if (!Number.isFinite(timestamp) || !value.isFinite()) return ''
  return `${dayjs(timestamp).format('YYYY-MM-DD')}\n${item.marker ?? ''}${$t('strategy.returnRate')}: ${value.gt(0) ? '+' : ''}${value.toFixed(2)}%`
}

const option = computed<EChartsOption>(() => {
  const success = appStore.semanticColor.state.success['500']
  const error = appStore.semanticColor.state.error['500']
  const axisLabel = {
    color: appStore.semanticColor.text['500'],
    fontSize: 12,
    hideOverlap: true
  }

  return {
    animation: false,
    grid: { top: 12, right: 24, bottom: 4, left: 4 },
    tooltip: { trigger: 'axis', confine: true, formatter: formatTooltip },
    xAxis: {
      type: 'time',
      boundaryGap: [0, 0],
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: {
        ...axisLabel,
        formatter: value => dayjs(value).format('YYYY/MM/DD')
      }
    },
    yAxis: {
      type: 'value',
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { ...axisLabel, formatter: formatAxisPercentage },
      splitLine: { lineStyle: { color: appStore.semanticColor.border['50'] } }
    },
    series: [
      {
        type: 'line',
        data: coloredReturnData.value.positive,
        showSymbol: returnData.value.length === 1,
        connectNulls: false,
        symbolSize: 6,
        lineStyle: { color: success, width: 2 },
        itemStyle: { color: success },
        areaStyle: { color: success, opacity: 0.16, origin: 0 }
      },
      {
        type: 'line',
        data: coloredReturnData.value.negative,
        showSymbol: returnData.value.length === 1,
        connectNulls: false,
        symbolSize: 6,
        lineStyle: { color: error, width: 2 },
        itemStyle: { color: error },
        areaStyle: { color: error, opacity: 0.16, origin: 0 }
      }
    ]
  }
})
</script>

<template>
  <view class="section">
    <view class="section-heading">
      <view class="text-caption-1b color-text-950">
        {{ $t("strategy.returnRate") }}
      </view>
      <view class="time-range-tabs ml-auto">
        <view
          v-for="item in timeRangeOptions"
          :key="item.value"
          class="time-range-tabs__item text-caption-2"
          :class="{ 'time-range-tabs__item--active': timeRange === item.value }"
          @click="handleTimeRangeChange(item.value)"
        >
          <text class="text-caption-1">
            {{ item.label }}
          </text>
        </view>
      </view>
    </view>
    <view class="chart-wrap mt-24rpx">
      <Echarts :option="option" :empty="returnData.length === 0" />
    </view>
  </view>
</template>

<style scoped lang="less">
.section {
  padding: 32rpx;
  border-bottom: 1px solid var(--v-border-200);
}
.section-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24rpx;
}
.chart-wrap {
  width: 100%;
  height: 400rpx;
}
.time-range-tabs {
  display: flex;
  gap: 16rpx;
}
.time-range-tabs__item {
  padding: 8rpx 16rpx;
  border: 2rpx solid var(--v-border-200);
  color: var(--v-text-600);

  &--active {
    border-color: var(--v-bg-brand-1);
    background-color: var(--v-bg-brand-1);
    color: var(--v-text-static-0);
  }
}
</style>
