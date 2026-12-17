<script setup lang="ts">
import type { HoldingItem } from '@valulu/api/track'
import { api_getTransferChartData } from '@valulu/api/track'
import { getDataZoomInside, getDataZoomSlider } from '@/components/Echarts/charts'
import { useAppStore } from '@/stores/app'
import { $b } from '@/utils'
import BaseChart from './BaseChart.vue'

interface Props {
  row: HoldingItem
  address?: string
  coinKey?: string
  coinKeys?: string[]
  entityAddresses?: string[]
  entityId?: string
}

const props = withDefaults(defineProps<Props>(), {})

const appStore = useAppStore()
const textColor = computed(() => appStore.semanticColor.text['950'])

function getTransCountChartOption(data: any) {
  const date = data.fromAmount.map((val: any) => val.key) // 日期(从任意一个取即可)
  const fromCount = data.fromCount.map((val: any) => val.val) // 转出次数
  const toCount = data.toCount.map((val: any) => val.val) // 转入次数
  const priceVals = data.priceList.map((val: any) => val.val)

  return {
    // 表格整体的位置
    // color: [theme.theme.value.colorPrimary, theme.theme.value.colorTextSecondary, '#FFC037'],
    backgroundColor: 'transparent',
    grid: {
      left: 20,
      right: 20,
      top: 32,
      bottom: 64
      // containLabel: true // grid 区域是否包含坐标轴的刻度标签
    },
    legend: {
      top: 0,
      itemWidth: 8,
      itemHeight: 8,
      icon: 'circle',
      textStyle: {
        color: textColor.value
      }
    },
    tooltip: {
      trigger: 'axis',
      confine: true
    },
    xAxis: [
      {
        type: 'category',
        data: date,
        splitLine: {
          show: false
        },
        axisLine: {
          show: false,
          onZero: false,
          lineStyle: {
            color: textColor.value
          }
        },
        axisLabel: { showMaxLabel: true, fontSize: 12 } // 大量数据时至少会显示最大值
      }
    ],
    yAxis: [
      {
        type: 'value',
        name: $t('signal.txns'),
        nameTextStyle: {
          align: 'right',
          padding: [0, 0, 0, 5]
        },
        minInterval: 1,
        axisLine: {
          show: false
        },
        axisLabel: {
          fontSize: 12,
          //   color: theme.theme.value.colorTextSecondary,
          formatter(value: any) {
            if (value >= 1) {
              return $b(value).toFormatKMB()
            } else {
              return $b(value).toFormat()
            }
          }
        },
        splitLine: {
          show: false,
          lineStyle: {
            color: textColor.value,
            type: 'dashed'
          }
        }
      },
      {
        type: 'value',
        name: $t('signal.coinPrice'),
        nameTextStyle: {
          align: 'left',
          color: '#FFC037',
          padding: [0, 5, 0, 0]
        },
        minInterval: 0.0001,
        axisLabel: {
          fontSize: 12,
          color: '#FFC037',
          formatter(value: any) {
            if (value >= 1) {
              return $b(value).toFormatKMB()
            } else {
              return $b(value).toFormat()
            }
          }
        },
        splitLine: {
          show: false,
          lineStyle: {
            color: textColor.value,
            type: 'dashed'
          }
        }
      }
    ],
    series: [
      {
        name: $t('signal.inputCount'),
        type: 'line',
        data: toCount,
        showSymbol: toCount.length === 1,
        smooth: true,
        stack: 'Total',
        itemStyle: {
          //   color: theme.theme.value.colorSuccess
        },
        areaStyle: {
          opacity: 0.1
        },
        emphasis: {
          focus: 'series'
        },
        tooltip: {
          valueFormatter(value: any) {
            return $b(value).toFormat()
          },
          confine: true
        }
      },
      {
        name: $t('signal.outputCount'),
        type: 'line',
        data: fromCount,
        showSymbol: fromCount.length === 1,
        smooth: true,
        stack: 'Total',
        itemStyle: {
          //   color: theme.theme.value.colorError
        },
        areaStyle: {
          opacity: 0.1
        },
        emphasis: {
          focus: 'series'
        },
        tooltip: {
          valueFormatter(value: any) {
            return $b(value).toFormat()
          },
          confine: true
        }
      },
      {
        name: $t('signal.coinPrice'),
        type: 'line',
        data: priceVals,
        yAxisIndex: 1,
        itemStyle: {
          color: '#FFC037'
        },
        lineStyle: {
          width: 2
        },
        smooth: true,
        showSymbol: priceVals.length === 1,
        tooltip: {
          valueFormatter(value: any) {
            return $b(value).toPrice()
          },
          confine: true
        }
      }
    ],
    dataZoom: [getDataZoomSlider(date), getDataZoomInside(date)]
  }
}
</script>

<template>
  <BaseChart v-bind="props" :api-function="api_getTransferChartData" :option-function="getTransCountChartOption" />
</template>

<style lang="scss" scoped></style>
