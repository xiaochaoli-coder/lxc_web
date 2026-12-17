<script setup lang="ts">
import type { StrategyDetailResult } from '@valulu/api/strategy'
import type {
  EChartsOption,
  TooltipComponentFormatterCallbackParams
} from 'echarts'
import dayjs from 'dayjs'
import Echarts from '@/components/Echarts/index.vue'
import Empty from '@/components/Empty'
import Tabs from '@/components/Tabs'
import { useAppStore } from '@/stores/app'
import { $b } from '@/utils'

interface Props {
  strategyDetail?: StrategyDetailResult
}

type ReturnRange = '7d' | '30d' | 'all'
type ReturnChartPoint = [timestamp: number, returnPercent: number]
type NullableReturnChartPoint = [
  timestamp: number,
  returnPercent: number | null
]

const props = defineProps<Props>()

const appStore = useAppStore()

const selectedRange = ref<ReturnRange>('all')
const rangeOptions = computed(
  () =>
    [
      { label: $t('strategy.last7Days'), value: '7d' },
      { label: $t('strategy.last30Days'), value: '30d' },
      { label: $t('common.all'), value: 'all' }
    ] satisfies Array<{ label: string, value: ReturnRange }>
)

const returnData = computed<ReturnChartPoint[]>(() => {
  const points: ReturnChartPoint[] = []
  const returnCurve
    = props.strategyDetail?.analytics?.curves[selectedRange.value]?.returnCurve
      ?? []

  for (const item of returnCurve) {
    const timestamp = Number(item.ts)
    const returnRate = $b(item.returnRate)

    if (!Number.isFinite(timestamp) || !returnRate.isFinite()) continue

    points.push([timestamp * 1000, returnRate.times(100).toNumber()])
  }

  return points.sort(
    ([firstTimestamp], [secondTimestamp]) => firstTimestamp - secondTimestamp
  )
})

const coloredReturnData = computed(() => {
  const positive: NullableReturnChartPoint[] = []
  const negative: NullableReturnChartPoint[] = []

  returnData.value.forEach((point, index) => {
    const [timestamp, returnPercent] = point
    const previousPoint = returnData.value[index - 1]

    if (previousPoint) {
      const [previousTimestamp, previousReturnPercent] = previousPoint
      const crossesZero
        = (previousReturnPercent < 0 && returnPercent > 0)
          || (previousReturnPercent > 0 && returnPercent < 0)

      if (crossesZero) {
        const previousMagnitude = $b(previousReturnPercent).abs()
        const interpolationRatio = previousMagnitude.div(
          previousMagnitude.plus($b(returnPercent).abs())
        )
        const zeroTimestamp = $b(timestamp)
          .minus(previousTimestamp)
          .times(interpolationRatio)
          .plus(previousTimestamp)
          .toNumber()

        positive.push([zeroTimestamp, 0])
        negative.push([zeroTimestamp, 0])
      }
    }

    if (returnPercent > 0) {
      positive.push(point)
      negative.push([timestamp, null])
    } else if (returnPercent < 0) {
      positive.push([timestamp, null])
      negative.push(point)
    } else {
      positive.push(point)
      negative.push(point)
    }
  })

  return { positive, negative }
})

function formatAxisPercentage(value: number) {
  const percentage = $b(value)
    .toFixed(2)
    .replace(/\.?0+$/, '')
  return `${percentage}%`
}

function formatTooltip(params: TooltipComponentFormatterCallbackParams) {
  const items = Array.isArray(params) ? params : [params]
  const item = items.find(item => {
    const value = item?.value
    return Array.isArray(value) && value[1] !== null && value[1] !== undefined
  })
  if (!item) return ''

  const value = item.value

  if (!Array.isArray(value)) return ''

  const timestamp = Number(value[0])
  const returnPercent = $b(String(value[1]))

  if (!Number.isFinite(timestamp) || !returnPercent.isFinite()) return ''

  const sign = returnPercent.gt(0) ? '+' : ''
  return [
    dayjs(timestamp).format('YYYY-MM-DD'),
    `${item.marker ?? ''}${$t('strategy.returnRate')}: ${sign}${returnPercent.toFixed(2)}%`
  ].join('<br/>')
}

const option = computed<EChartsOption>(() => {
  const successColor = appStore.semanticColor.state.success['500']
  const errorColor = appStore.semanticColor.state.error['500']

  return {
    animation: false,
    grid: {
      top: 8,
      right: 0,
      bottom: 0,
      left: 0
    },
    tooltip: {
      trigger: 'axis',
      confine: true,
      formatter: formatTooltip
    },
    xAxis: {
      type: 'time',
      boundaryGap: [0, 0],
      axisLine: {
        show: false
      },
      axisTick: {
        show: false
      },
      axisLabel: {
        margin: 12,
        color: appStore.semanticColor.text['500'],
        fontSize: 12,
        hideOverlap: true,
        formatter: value => dayjs(Number(value)).format('YYYY/MM/DD')
      }
    },
    yAxis: {
      type: 'value',
      axisLine: {
        show: false
      },
      axisTick: {
        show: false
      },
      axisLabel: {
        margin: 12,
        color: appStore.semanticColor.text['500'],
        fontSize: 12,
        formatter: formatAxisPercentage
      },
      splitLine: {
        lineStyle: {
          color: appStore.semanticColor.border['50'],
          width: 1
        }
      }
    },
    series: [
      {
        name: $t('strategy.positiveReturnRate'),
        type: 'line',
        data: coloredReturnData.value.positive,
        showSymbol: returnData.value.length === 1,
        symbolSize: 8,
        smooth: false,
        connectNulls: false,
        lineStyle: {
          color: successColor,
          width: 2
        },
        itemStyle: {
          color: successColor
        },
        areaStyle: {
          color: successColor,
          origin: 0,
          opacity: 0.2
        }
      },
      {
        name: $t('strategy.negativeReturnRate'),
        type: 'line',
        data: coloredReturnData.value.negative,
        showSymbol: returnData.value.length === 1,
        symbolSize: 8,
        smooth: false,
        connectNulls: false,
        lineStyle: {
          color: errorColor,
          width: 2
        },
        itemStyle: {
          color: errorColor
        },
        areaStyle: {
          color: errorColor,
          origin: 0,
          opacity: 0.2
        }
      }
    ]
  }
})
</script>

<template>
  <div class="p-20px b-solid b-1px border-border-200">
    <div class="flex items-center gap-4px">
      <div class="w-16px b-b-solid b-b-2px border-state-success-500" />
      <div class="text-body-3 color-text-950">
        {{ $t("strategy.returnRate") }}
      </div>
    </div>

    <div class="mt-12px h-212px">
      <Empty v-if="returnData.length === 0" />
      <Echarts v-else :option />
    </div>

    <div class="mt-12px flex justify-start">
      <Tabs v-model="selectedRange" :options="rangeOptions" size="small" />
    </div>
  </div>
</template>
