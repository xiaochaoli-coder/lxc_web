<script setup lang="ts">
import type { HoldingItem } from '@valulu/api/track'
import { api_getTransferChartData } from '@valulu/api/track'

import { useAppStore } from '@/stores/app'
import { $b, $t } from '@/utils'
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

function countPreviousTotal(
  arr: [{ key: string, val: string | number }],
  date: string
) {
  const targetIndex = arr.findIndex(val => val.key === date)
  let total = $b(0)
  arr.some((item, index) => {
    if (index <= targetIndex) {
      total = total.plus($b(item.val))
    } else {
      return true
    }
  })
  if (total.isGreaterThanOrEqualTo(1) || total.isZero()) {
    return total.toFormat(0)
  } else {
    return total.toFormat(8)
  }
}

function formatValue(value: any) {
  const val = $b(value)
  if (val.isGreaterThanOrEqualTo(1) || val.isZero()) {
    return val.toFormat(0)
  } else {
    return val.toFormat(8)
  }
}

function formatPrice(value: any) {
  return `$${$b(value).toPrice()}`
}

const appStore = useAppStore()
const textColor = computed(() => appStore.semanticColor.text['950'])

function getTransAmountOption(data: any) {
  const date = data.fromAmount.map((val: any) => val.key) // 日期(从任意一个取即可)
  const fromAmount = data.fromAmount.map((val: any) => val.val) // 转出金额
  const toAmount = data.toAmount.map((val: any) => val.val) // 转入金额
  const priceVals = data.priceList.map((val: any) => val.val)

  return {
    // 表格整体的位置
    // color: [theme.theme.value.colorSuccess, theme.theme.value.colorError, '#FFC037'],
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
      confine: true,
      formatter: (params: any) => {
        let inData: any
        let outData: any
        let coinPrice: any

        params.forEach((val: any) => {
          if (val.seriesName === $t('signal.inputAmount')) {
            inData = val
          } else if (val.seriesName === $t('signal.outputAmount')) {
            outData = val
          } else if (val.seriesName === $t('signal.coinPrice')) {
            coinPrice = val
          }
        })

        let result = `${params[0]?.axisValue || ''}\n`

        if (inData) {
          const inDataValue = formatValue(inData.value)
          const inDataTotal = countPreviousTotal(
            data.toAmount,
            inData.axisValue
          )
          result += `${inData.seriesName}(${$t('signal.accumulativeTotal')}): ${inDataValue}(${inDataTotal})\n`
        }

        if (outData) {
          const outDataValue = formatValue(outData.value)
          const outDataTotal = countPreviousTotal(
            data.fromAmount,
            outData.axisValue
          )
          result += `${outData.seriesName}(${$t('signal.accumulativeTotal')}): ${outDataValue}(${outDataTotal})\n`
        }

        if (coinPrice) {
          const coinPriceValue = formatPrice(coinPrice.value)
          result += `${$t('signal.coinPrice')}: ${coinPriceValue}`
        }

        return result
      }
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
        name: $t('signal.volueme'),
        nameTextStyle: {
          align: 'left',
          padding: [0, 0, 0, 5]
        },
        minInterval: 0.0001,
        axisLine: {
          show: false
        },
        axisLabel: {
          fontSize: 10,
          inside: true,
          formatter(value: any) {
            if (value >= 1) {
              return $b(value).toFormat(0)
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
          padding: [0, 5, 0, 0],
          opacity: 1
        },
        minInterval: 0.0001,
        axisLabel: {
          fontSize: 10,
          inside: true,
          color: '#FFC037',
          formatter(value: any) {
            if (value >= 1) {
              return $b(value).toFormat(0)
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
        name: $t('signal.inputAmount'),
        type: 'line',
        data: toAmount,
        showSymbol: toAmount.length === 1,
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
        }
        // tooltip: {
        //   valueFormatter(value: any) {
        //     if (!value) return '--';
        //     return $b(value).toFormat(2);
        //   },
        //   confine: true
        // }
      },
      {
        name: $t('signal.outputAmount'),
        type: 'line',
        data: fromAmount,
        showSymbol: fromAmount.length === 1,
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
        }
        // tooltip: {
        //   valueFormatter(value: any) {
        //     if (!value) return '--';
        //     return $b(value).toFormat(2);
        //   },
        //   confine: true
        // }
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
        showSymbol: priceVals.length === 1
        // tooltip: {
        //   valueFormatter(value: any) {
        //     if (!value) return '--';
        //     return '$' + $b(value).toFormat(2);
        //   },
        //   confine: true
        // }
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
    :option-function="getTransAmountOption"
  />
</template>

<style lang="scss" scoped></style>
