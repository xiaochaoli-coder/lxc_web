<script setup lang="ts">
import type { EChartsOption } from 'echarts'
import type { ChartProps } from './types'
import { useAppStore } from '@/stores/app'
import { ChartType } from './types'

const props = defineProps<ChartProps>()

const appStore = useAppStore()

const barName = computed(() => $t('token.volumeHistory'))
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
      top: 8,
      itemWidth: 30,
      itemHeight: 3,
      textStyle: {
        color: appStore.semanticColor.text['950']
      },
      data: [
        {
          name: barName.value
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
    ]
    // dataZoom: [getDataZoomInside()]
  }
}

watchEffect(() => {
  getChatOption()
})
</script>

<template>
  <v-echarts :option="option" style="height: 100%" />
</template>

<style scoped lang="scss"></style>
