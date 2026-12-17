<script setup lang="ts">
import type { ECharts, EChartsOption } from 'echarts'
import type { ChartProps } from './types'

import { useAppStore } from '@/stores/app'
import { ChartType } from './types'

const props = defineProps<ChartProps>()

const appStore = useAppStore()

const barName = computed(() => $t('token.fundAccumulation'))
const lineNmae = computed(() => $t('common.price'))

const green = appStore.semanticColor.state.success['500']
const red = appStore.semanticColor.state.error['500']

const option = ref<EChartsOption>()

function getChatOption() {
  option.value = {
    backgroundColor: 'transparent',
    grid: {
      left: 0,
      right: 0,
      top: 32,
      bottom: 64
    },
    legend: {
      top: '8px',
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
      formatter(name) {
        if (name === barName.value) {
          return `{green| }{red| } ${name}`
        }
        return `${name}`
      },
      data: [
        {
          name: barName.value,
          itemStyle: {
            opacity: 0
          },
          lineStyle: {
            opacity: 0
          }
        },
        {
          name: lineNmae.value
        }
      ]
    },
    tooltip: {
      trigger: 'axis'
    },
    xAxis: {
      type: 'category',
      axisLine: {
        show: false
      },
      axisLabel: {
        color: appStore.semanticColor.text['950'],
        fontWeight: 400,
        fontSize: 12,
        alignMinLabel: 'left',
        alignMaxLabel: 'right'
      },
      data: props.timeList
    },
    yAxis: [
      {
        type: 'value',
        name: barName.value,
        axisLabel: {
          fontSize: 12,
          color: appStore.semanticColor.text['950'],
          formatter(value: any) {
            return $b(value).toFormatKMB()
          }
        },
        nameTextStyle: {
          align: 'right',
          fontSize: 12,
          color: appStore.semanticColor.text['950']
        },
        splitLine: {
          show: false
        },
        minInterval: 0.0001,
        z: 10
      },
      {
        type: 'value',
        name: lineNmae.value,
        axisLabel: {
          fontSize: 12,
          color: appStore.semanticColor.text['950']
        },
        nameTextStyle: {
          align: 'left',
          fontSize: 12,
          color: appStore.semanticColor.text['950']
        },
        splitLine: {
          show: false
        },
        minInterval: 0.0001,
        scale: true,
        z: 10
      }
    ],
    series: [
      {
        name: barName.value,
        type: props.chartType === ChartType.BAR ? 'bar' : 'line',
        itemStyle: {
          color: green,
          opacity: 1
        },
        yAxisIndex: 0,
        data: props.particleList,
        tooltip: {
          valueFormatter: value => {
            return `${$b(value as string).toFormatKMB()}`
          }
        },
        symbol: 'none'
      },
      {
        name: $t('common.price'),
        type: 'line',
        itemStyle: {
          color: appStore.semanticColor.state.yellow['500'],
          opacity: 1
        },
        symbolSize: 10,
        showSymbol: false,
        yAxisIndex: 1,
        data: props.priceList,
        tooltip: {
          valueFormatter: value => {
            return `${$b(value as string).toPrice()}`
          }
        }
      }
    ],
    visualMap: [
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
    // dataZoom: [getDataZoomInside()]
  }
}

function chartInit(instance: ECharts) {
  instance.on('legendselectchanged', (params: any) => {
    const inactiveColor = (instance.getOption() as any).legend[0]?.inactiveColor
    instance.setOption({
      legend: {
        textStyle: {
          rich: {
            green: {
              backgroundColor: params.selected[barName.value]
                ? appStore.semanticColor.state.success['500']
                : inactiveColor
            },
            red: {
              backgroundColor: params.selected[barName.value]
                ? appStore.semanticColor.state.error['500']
                : inactiveColor
            }
          }
        }
      }
    })
  })
}

watchEffect(() => {
  getChatOption()
})
</script>

<template>
  <v-echarts :option="option" style="height: 100%" @init="chartInit" />
</template>

<style scoped lang="scss"></style>
