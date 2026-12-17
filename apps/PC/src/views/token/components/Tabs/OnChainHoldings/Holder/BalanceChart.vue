<script setup lang="ts">
import type { HoldingItem } from '@valulu/api/track'
import { api_getBalanceChart } from '@valulu/api/track'
import { getDataZoomSlider } from '@/components/Echarts/charts'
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

function getBalanceOption(data: any) {
  const balanceKeys = data.balanceList.map((val: any) => val.key) // 改变数据结构并使用
  const balanceVals = data.balanceList.map((val: any) => val.val)
  // 兼容币价太小
  let priceVals: any[] = data.priceList.map((val: any) => $b(val.val))
  const multipleValue = 10 ** ($b.minimum(...priceVals.filter(item => !item.isZero())).dp() as number)
  priceVals = priceVals.map(bn => bn.times(multipleValue).toPrice(false).replace(/,/g, ''))

  return {
    backgroundColor: 'transparent',
    // 表格整体的位置
    grid: {
      left: 0,
      right: 0,
      top: 32,
      bottom: 64
      // containLabel: true // grid 区域是否包含坐标轴的刻度标签
    },
    legend: {
      top: 0,
      icon: 'circle', // 设置图例的形状为矩形
      itemWidth: 8, // 可以设置图例的宽度
      itemHeight: 8, // 可以设置图例的高度
      textStyle: {
        color: textColor.value
      }
    },
    tooltip: {
      trigger: 'axis',
      padding: 10,
      confine: true
    },
    xAxis: {
      type: 'category',
      axisTick: {
        alignWithLabel: true // 刻度与标签对齐
      },
      axisLine: {
        show: false,
        onZero: false,
        lineStyle: {
          color: textColor.value
        }
      },
      axisLabel: { showMaxLabel: true, fontSize: 12 }, // 大量数据时至少会显示最大值
      position: 'bottom',
      data: balanceKeys
    },
    yAxis: [
      {
        type: 'value',
        name: $t('signal.balance'),
        nameTextStyle: {
          align: 'right',
          color: '#0784c3',
          padding: [0, 0, 0, 5]
        },
        axisLabel: {
          fontSize: 12,
          color: '#0784c3',
          formatter(value: any) {
            if (value >= 1) {
              return $b(value).toFormatKMB()
            } else {
              return $b(value).toPrice()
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
          padding: [0, 5, 0, 0],
          opacity: 1
        },
        minInterval: 0.0001,
        axisLabel: {
          fontSize: 12,
          color: '#FFC037',
          formatter(value: any) {
            value = value / multipleValue
            if (value >= 1000) {
              return $b(value).toFormatKMB()
            } else {
              return $b(value).toPrice()
            }
          }
        },
        splitLine: {
          show: false,
          lineStyle: {
            color: textColor.value,
            type: 'dashed'
          }
        },
        scale: true
      }
    ],
    series: [
      {
        name: $t('signal.balance'),
        type: 'line',
        data: balanceVals,
        symbolSize: 5, // 标识大小
        itemStyle: {
          color: '#0784c3' // 单个symbol的颜色
        },
        lineStyle: {
          width: 2
        },
        smooth: true,
        tooltip: {
          valueFormatter(value: any) {
            return $b(value as string).toPrice({ ellipsis: false })
          },
          confine: true
        },
        showSymbol: balanceVals.length === 1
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
        tooltip: {
          valueFormatter(value: any) {
            if (value) {
              value = (value as number) / multipleValue
              return `$ ${$b(value).toPrice({ ellipsis: false })}`
            } else {
              return '--'
            }
          },
          confine: true
        },
        showSymbol: balanceVals.length === 1
      }
    ],
    dataZoom: [getDataZoomSlider(balanceKeys)]
  }
}
</script>

<template>
  <BaseChart v-bind="props" :api-function="api_getBalanceChart" :option-function="getBalanceOption" />
</template>

<style lang="scss" scoped></style>
