<script setup lang="ts">
import type { HoldingItem } from '@valulu/api/track'
import { api_getTransferChartData } from '@valulu/api/track'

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
    grid: {
      left: 0,
      right: 0,
      top: 50,
      bottom: 20,
      containLabel: true // grid 区域是否包含坐标轴的刻度标签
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
      //   formatter: (params: any) => {
      //     let inData: any;
      //     let outData: any;
      //     let coinPrice: any;
      //     params.forEach((val: any) => {
      //       if (val.seriesName === $t('signal.inputCount')) {
      //         inData = val;
      //       } else if (val.seriesName === $t('signal.outputCount')) {
      //         outData = val;
      //       } else if (val.seriesName === $t('signal.coinPrice')) {
      //         coinPrice = val;
      //       }
      //     });
      //     let inDataDom = `<div style="display:flex;align-items:center;margin-bottom:5px;">
      //           <div style="width:10px;height:10px;margin-right:5px;border-radius: 10px;background-color:${inData?.color}"></div>
      //           <div style="width:100%;display:flex;justify-content: space-between;">
      //             <div style="color: #2C323D;margin-right:16px">${inData?.seriesName}(${$t('signal.accumulativeTotal')})</div>
      //             <div style="color: #666;font-weight: 600;">${$b(inData?.value as string).toFormat(8)}(${countPreviousTotal(
      //       data.toCount,
      //       inData?.axisValue
      //     )})</div>
      //           </div>
      //         </div>`;
      //     let outDataDom = `<div style="display:flex;align-items:center;margin-bottom:5px;">
      //           <div style="width:10px;height:10px;margin-right:5px;border-radius: 10px;background-color:${outData?.color}"></div>
      //           <div style="width:100%;display:flex;justify-content: space-between;">
      //             <div style="color: #2C323D;margin-right:16px">${outData?.seriesName}(${$t('signal.accumulativeTotal')})</div>
      //             <div style="color: #666;font-weight: 600;">${$b(outData?.value as string).toFormat(8)}(${countPreviousTotal(
      //       data.fromCount,
      //       outData?.axisValue
      //     )})</div>
      //           </div>
      //         </div>`;
      //     let coinPriceDom = `<div style="display:flex;align-items:center;">
      //           <div style="width:10px;height:10px;margin-right:5px;border-radius: 10px;background-color:#FFC037"></div>
      //           <div style="width:100%;display:flex;justify-content: space-between;">
      //             <div style="color: #2C323D;margin-right:16px">${$t('signal.coinPrice')}</div>
      //             <div style="color: #666;font-weight: 600;">${coinPrice ? '$' + $b(coinPrice.value as string).toPrice(false) : '--'}</div>
      //           </div>
      //         </div>`;
      //     return `<div style="margin-bottom:5px;">${params[0]?.axisValue}</div>
      //          ${inData ? inDataDom : ''}
      //          ${outData ? outDataDom : ''}
      //          ${coinPrice ? coinPriceDom : ''} `;
      //   }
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
        axisLabel: {
          color: appStore.semanticColor.text['400'],
          fontWeight: 400,
          fontSize: 10,
          alignMinLabel: 'left',
          alignMaxLabel: 'right'
        }
      }
    ],
    yAxis: [
      {
        type: 'value',
        name: $t('signal.txns'),
        nameTextStyle: {
          align: 'left',
          padding: [0, 0, 0, 5]
        },
        minInterval: 1,
        axisLine: {
          show: false
        },
        axisLabel: {
          fontSize: 10,
          inside: true,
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
          align: 'right',
          color: '#FFC037',
          padding: [0, 5, 0, 0]
        },
        minInterval: 0.0001,
        axisLabel: {
          fontSize: 10,
          inside: true,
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
    :api-function="api_getTransferChartData"
    :option-function="getTransCountChartOption"
  />
</template>

<style lang="scss" scoped></style>
