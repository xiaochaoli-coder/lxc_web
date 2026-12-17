<script setup lang="ts">
import type { HoldingItem } from '@valulu/api/track'
import { api_getCostChartData } from '@valulu/api/track'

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

function getCostOption(data: any) {
  const key = data.holdingPrice.map((val: any) => val.key)
  const holdingPrice = data.holdingPrice.map((val: any) => val.val)
  // const holdingPrice = data.holdingPrice.map(val => val.val);
  const priceVals = data.price.map((val: any) => val.val)

  return {
    // color: [theme.theme.value.colorPrimary, '#FFC037', theme.theme.value.colorTextSecondary],
    backgroundColor: 'transparent',
    // graphic: [
    //   {
    //     type: 'image',
    //     left: 100,
    //     top: 50,
    //     style: {
    //       image: `/static/images/echarts-watermark.png`,
    //       width: 1100
    //     }
    //   }
    // ],
    // 表格整体的位置
    grid: {
      left: 0,
      right: 0,
      top: 50,
      bottom: 20,
      containLabel: true // grid 区域是否包含坐标轴的刻度标签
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
    // 显示hover的提示框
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
      axisLabel: {
        color: appStore.semanticColor.text['400'],
        fontWeight: 400,
        fontSize: 10,
        alignMinLabel: 'left',
        alignMaxLabel: 'right'
      },
      position: 'bottom',
      data: key
    },
    yAxis: [
      {
        type: 'value',
        name: $t('common.holdingCost'),
        nameTextStyle: {
          align: 'left', // 防止y轴名称超出隐藏
          padding: [0, 0, 0, 5]
        },
        // 设置Y轴网格线样式
        splitLine: {
          show: false,
          lineStyle: {
            color: textColor.value,
            type: 'dashed'
          }
        },
        axisLabel: {
          fontSize: 10,
          inside: true,
          formatter(value: any) {
            if (value >= 1) {
              return $b(value).toFormatKMB()
            } else {
              return $b(value).toFormat()
            }
          }
        }
      }
    ],
    series: [
      {
        name: $t('common.holdingCost'),
        type: 'line',
        data: holdingPrice,
        itemStyle: {
          //   color: theme.theme.value.colorPrimary
        },
        lineStyle: {
          // 折线样式
          width: 2
        },
        smooth: true,
        // 绘制面积图
        areaStyle: {
          //   color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          //     {
          //       offset: 0,
          //       color: theme.getRgbaTheme('colorPrimary', 0.3)
          //     },
          //     {
          //       offset: 1,
          //       color: theme.getRgbaTheme('colorBgLayout', 0)
          //     }
          //   ])
        },
        tooltip: {
          valueFormatter(value: any) {
            return `$ ${$b(value as string).toPrice({ ellipsis: false })}`
          },
          confine: true
        },
        showSymbol: holdingPrice.length === 1
      },
      {
        name: $t('signal.coinPrice'),
        type: 'line',
        data: priceVals,
        itemStyle: {
          color: '#FFC037'
        },
        lineStyle: {
          // 折线样式
          width: 2
        },
        smooth: true,
        tooltip: {
          valueFormatter(value: any) {
            if (value) {
              return `$ ${$b(value as string).toPrice({ ellipsis: false })}`
            } else {
              return '--'
            }
          },
          confine: true
        },
        showSymbol: priceVals.length === 1
      }
    ],
    dataZoom: [
      {
        type: 'inside',
        start: ((priceVals.length - 30) / priceVals.length) * 100,
        end: 100
      }
    ]
  }
}
</script>

<template>
  <BaseChart
    v-bind="props"
    :api-function="api_getCostChartData"
    :option-function="getCostOption"
  />
</template>

<style lang="scss" scoped></style>
