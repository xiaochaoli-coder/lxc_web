<script setup lang="ts">
import type { HoldingItem } from '@valulu/api/track'
import { api_getProfitLossChartData } from '@valulu/api/track'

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
const greenColor = computed(() => appStore.semanticColor.state.success['500'])
const redColor = computed(() => appStore.semanticColor.state.error['500'])

function getProfitLossOption(data: any) {
  const key = data.dayList.map((val: any) => val.key)
  const dayList = data.dayList.map((val: any) => val.val)
  const totalList = data.totalList.map((val: any) => val.val)
  const priceVals = data.priceList.map((val: any) => val.val)

  return {
    color: [greenColor.value, redColor.value],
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
      data: [
        {
          name: $t('signal.cumulativeFrofit_Loss'),
          itemStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                {
                  offset: 0,
                  color: greenColor.value // 0% 处的颜色
                },
                {
                  offset: 1,
                  color: redColor.value // 100% 处的颜色
                }
              ],
              global: false // 缺省为 false
            }
          }
        },
        {
          name: $t('signal.daily_Frofit_Loss'),
          itemStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                {
                  offset: 0,
                  color: greenColor.value // 0% 处的颜色
                },
                {
                  offset: 1,
                  color: redColor.value // 100% 处的颜色
                }
              ],
              global: false // 缺省为 false
            }
          }
        }
        // { name: '币价' }
      ],
      icon: 'circle', // 设置图例的形状为矩形
      itemStyle: {
        opacity: 1
      },
      textStyle: {
        color: textColor.value
      },
      itemWidth: 8, // 可以设置图例的宽度
      itemHeight: 8 // 可以设置图例的高度
    },
    // 显示hover的提示框
    tooltip: {
      trigger: 'axis',
      // padding: 16, // 设置内边距
      valueFormatter: (value: any) => `$${$b(value).toFormatKMB()}`,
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
        nameTextStyle: {
          align: 'left' // 防止y轴名称超出隐藏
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
            return $b(value).toFormatKMB()
          }
        },
        minInterval: 0.0001
      }
    ],
    // 由于echarts中存在的未知bug，会让柱状图的颜色总是和面积图相反
    // 因此在使用visualMap时，在下面设置 seriesIndex: [0]，让其只影响面积图（折线图），让柱状图不受影响，这样柱状图的颜色就为正常
    // 由于只影响到了一个图，因此tooltip中也会出现反过来的情况，因此在上面处理tooltip时需要特殊处理颜色相反的情况
    visualMap: [
      {
        show: false,
        seriesIndex: [0], // 让此功能只影响折线面积图
        pieces: [
          {
            lte: 0, // 数据<0配置
            color: greenColor.value // 设置区域背景色
          },
          {
            gt: Number.MIN_VALUE, // 数据>0配置
            color: redColor.value // 设置区域背景色
          }
        ]
      }
    ],
    series: [
      {
        name: $t('signal.cumulativeFrofit_Loss'),
        type: 'line',
        data: totalList,
        lineStyle: {
          // 折线样式
          width: 2
        },
        smooth: true,
        showSymbol: totalList.length === 1,
        areaStyle: {
          opacity: 0.1
        },
        itemStyle: {
          opacity: 0
        }
      },
      {
        name: $t('signal.daily_Frofit_Loss'),
        type: 'bar',
        data: dayList,
        itemStyle: {
          color: (params: any) => {
            if ($b(params.value as string).gte(0)) {
              return greenColor.value
            } else {
              return redColor.value
            }
          }
        }
      }
    ],
    dataZoom: [
      {
        type: 'inside',
        start: ((dayList.length - 30) / dayList.length) * 100,
        end: 100
      }
    ]
  }
}
</script>

<template>
  <BaseChart
    v-bind="props"
    :api-function="api_getProfitLossChartData"
    :option-function="getProfitLossOption"
  />
</template>

<style lang="scss" scoped></style>
