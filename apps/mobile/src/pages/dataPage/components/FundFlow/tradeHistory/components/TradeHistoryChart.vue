<script setup lang="ts">
import type { EChartsOption } from 'echarts'
import type { UniEchartsInst } from 'uni-echarts/shared'
import type { Time } from '@/components/TimeSelectPopup'
import type { VIPMaskOption } from '@/components/VIPMask/types'
import { UserRole } from '@valulu/enums'
import dayjs from 'dayjs'
import * as echarts from 'echarts/core'
import { provideEcharts } from 'uni-echarts/shared'
import VIPMask from '@/components/VIPMask'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { $b } from '@/utils'
import { ChartType } from '../types'

interface Props {
  data: Array<any>
  loading: boolean
  timeParticle: Time
  chartType: ChartType
  flow?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  flow: true
})

provideEcharts(echarts)

const appStore = useAppStore()
const userStore = useUserStore()
const chartRef = useTemplateRef<UniEchartsInst>('chart')

const barName = computed(() => props.flow ? $t('token.fundAccumulation') : $t('token.volumeHistory'))
const lineName = $t('common.price')
const green = appStore.semanticColor.state.success['500']
const red = appStore.semanticColor.state.error['500']

const option = ref<EChartsOption>()

const sortedData = computed(() =>
  [...props.data].sort((left, right) => dayjs(left.date).valueOf() - dayjs(right.date).valueOf())
)

const particleList = computed(() =>
  sortedData.value.map(item => item.timeParticleData[props.timeParticle])
)

const mockPosition = computed<VIPMaskOption['position']>(() => {
  if ([UserRole.VIP, UserRole.VIP_PRO].includes(userStore.userRole)) return null
  if (props.loading) return null
  if (~particleList.value.findIndex(Boolean)) return null
  return {
    top: '0',
    right: '0',
    bottom: '0',
    left: '0'
  }
})

function buildLegend(): EChartsOption['legend'] {
  if (props.flow) {
    return {
      top: '8rpx',
      itemWidth: 30,
      itemHeight: 3,
      textStyle: {
        rich: {
          green: {
            width: 15,
            height: 3,
            backgroundColor: green
          },
          red: {
            width: 15,
            height: 3,
            backgroundColor: red
          }
        }
      },
      formatter(name: string) {
        if (name === barName.value)
          return `{green| }{red| } ${name}`
        return name
      },
      data: [
        {
          name: barName.value,
          itemStyle: { opacity: 0 }
        },
        {
          name: lineName
        }
      ]
    }
  }

  return {
    top: '8rpx',
    itemWidth: 30,
    itemHeight: 3,
    textStyle: {
      color: appStore.semanticColor.text['400']
    },
    data: [
      { name: barName.value },
      { name: lineName }
    ]
  }
}

function buildSeries(mainSeriesType: 'bar' | 'line', barData: Array<number>, lineData: Array<number>): EChartsOption['series'] {
  const mainSeries = {
    name: barName.value,
    type: mainSeriesType,
    itemStyle: {
      color: green,
      opacity: 1
    },
    yAxisIndex: 0,
    data: barData,
    symbol: 'none'
  }

  const priceSeries = {
    name: lineName,
    type: 'line' as const,
    itemStyle: {
      color: appStore.semanticColor.state.yellow['500'],
      opacity: 1
    },
    symbolSize: 10,
    showSymbol: false,
    yAxisIndex: 1,
    data: lineData
  }

  return [mainSeries, priceSeries]
}

function getChartOption() {
  if (!sortedData.value.length) {
    option.value = undefined
    return
  }

  const xData = sortedData.value.map(item => dayjs(item.date).format('MM/DD HH:mm:ss'))
  const barData = particleList.value
  const lineData = sortedData.value.map(item => item.coinPrice)
  const mainSeriesType = props.chartType === ChartType.BAR ? 'bar' : 'line'

  const chartOption: EChartsOption = {
    backgroundColor: 'transparent',
    grid: {
      left: 0,
      right: 0,
      top: '60rpx',
      bottom: '80rpx'
    },
    legend: buildLegend(),
    tooltip: {
      trigger: 'axis',
      formatter(params: any) {
        const index = params[0].dataIndex
        const lines = [dayjs(sortedData.value[index].date).format('YYYY/MM/DD HH:mm:ss')]
        lines.push(`${barName.value}: ${$b(barData[index]).toFormatKMB()}`)
        lines.push(`${lineName}: ${$b(lineData[index]).toPrice()}`)
        return lines.join('\n')
      }
    },
    xAxis: {
      type: 'category',
      axisLine: { show: false },
      axisLabel: {
        color: appStore.semanticColor.text['400'],
        fontWeight: 400,
        fontSize: 10,
        alignMinLabel: 'left',
        alignMaxLabel: 'right'
      },
      data: xData
    },
    yAxis: [
      {
        type: 'value',
        name: barName.value,
        axisLabel: {
          inside: true,
          fontSize: 10,
          color: appStore.semanticColor.text['400'],
          formatter(value: number) {
            return $b(value).toFormatKMB()
          }
        },
        nameTextStyle: {
          align: 'left',
          fontSize: 10,
          color: appStore.semanticColor.text['400']
        },
        splitLine: { show: false },
        minInterval: 0.0001,
        z: 10
      },
      {
        type: 'value',
        name: lineName,
        axisLabel: {
          inside: true,
          fontSize: 10,
          color: appStore.semanticColor.text['400']
        },
        nameTextStyle: {
          align: 'right',
          fontSize: 10,
          color: appStore.semanticColor.text['400']
        },
        splitLine: { show: false },
        minInterval: 0.0001,
        scale: true,
        z: 10
      }
    ],
    series: buildSeries(mainSeriesType, barData, lineData),
    dataZoom: [
      {
        type: 'inside',
        start: barData.length > 30 ? ((barData.length - 30) / barData.length) * 100 : 0,
        end: 100
      }
    ]
  }

  if (props.flow) {
    chartOption.visualMap = [
      {
        show: false,
        dimension: 1,
        seriesIndex: [0],
        pieces: [
          { lte: 0, color: red },
          { gt: Number.MIN_VALUE, color: green }
        ]
      }
    ]
  }

  option.value = chartOption
}

function onLegendSelectChanged(params: any) {
  if (!props.flow) return

  const instance = chartRef.value?.getInstance()
  if (!instance) return

  const inactiveColor = instance.getOption().legend?.[0]?.inactiveColor
  instance.setOption({
    legend: {
      textStyle: {
        rich: {
          green: {
            backgroundColor: params.selected[barName.value] ? green : inactiveColor
          },
          red: {
            backgroundColor: params.selected[barName.value] ? red : inactiveColor
          }
        }
      }
    }
  })
}

watch(
  [sortedData, () => props.timeParticle, () => props.chartType, () => props.flow],
  getChartOption,
  { immediate: true }
)
</script>

<template>
  <view class="trade-history-chart h-full">
    <VIPMask :position="mockPosition">
      <v-Echarts
        ref="chart"
        class="trade-history-chart__canvas h-680rpx"
        :option="option"
        autoresize
        @legendselectchanged="onLegendSelectChanged"
      />
    </VIPMask>
  </view>
</template>

<style scoped lang="less">
.trade-history-chart {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;

  &__canvas {
    flex: 1;
    min-height: 520rpx;
  }
}
</style>
