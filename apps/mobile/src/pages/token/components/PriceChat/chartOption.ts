import type { EChartsOption } from 'echarts'
import Color from 'color'
import dayjs from 'dayjs'
import * as echarts from 'echarts'
import { useAppStore } from '@/stores/app'
import { $b } from '@/utils'

export function getLineOption(list: Array<any>): EChartsOption {
  const appStore = useAppStore()

  const xAxisData: number[] = []
  const lineData: Array<number | string> = []

  list.forEach(item => {
    xAxisData.push(item.time)
    lineData.push(item.closePrice || item.meanPrice)
  })
  return {
    backgroundColor: 'transparent',
    grid: {
      left: '0',
      top: '24px',
      right: '0',
      bottom: '10%'
    },
    tooltip: {
      trigger: 'axis',
      formatter(parame: any) {
        const index: number = parame[0].dataIndex
        return `${dayjs(new Date(xAxisData[index])).format('YYYY-MM-DD HH:mm:ss')}\n` + `$${$b(lineData[index]).toPrice()}`
      },
      extraCssText: 'z-index: 1',
      alwaysShowContent: false,
      hideDelay: 100,
      confine: true
    },
    xAxis: {
      type: 'category',
      axisLine: {
        show: false
      },
      axisTick: {
        show: false
      },
      axisLabel: {
        color: appStore.semanticColor.text[400],
        fontWeight: 400,
        fontSize: 10,
        lineHeight: 14,
        alignMinLabel: 'left',
        formatter: (value: string) => {
          return dayjs(new Date(Number(value))).format('MM/DD HH:mm')
        }
      },
      data: xAxisData
    },
    yAxis: {
      type: 'value',
      position: 'left',
      boundaryGap: [0, 0],
      scale: true,
      axisLabel: {
        inside: true,
        color: appStore.semanticColor.text[400],
        fontWeight: 400,
        fontSize: 10
      },
      splitLine: {
        show: false
      }
    },
    series: [
      {
        name: $t('common.price'),
        type: 'line',
        itemStyle: {
          color: appStore.semanticColor.state.success[500]
        },
        lineStyle: {
          width: 1
        },
        symbolSize: 10,
        showSymbol: false,
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            {
              offset: 0,
              color: Color(appStore.semanticColor.state.success[500]).alpha(0.6).toString()
            },
            {
              offset: 0.5,
              color: Color(appStore.semanticColor.state.success[500]).alpha(0.2).toString()
            },
            {
              offset: 1,
              color: Color(appStore.semanticColor.state.success[500]).alpha(0).toString()
            }
          ])
        },
        data: lineData
      }
    ],
    dataZoom: [{
      type: 'inside',
      start: (lineData.length - 30) / lineData.length * 100,
      end: 100
    }]
  }
}

export function getKLineOption(list: Array<any>): EChartsOption {
  const appStore = useAppStore()

  const dataList: Array<Array<number>> = []
  const dateList: Array<string> = []
  list.map(v => {
    dataList.push([v.openPrice, v.closePrice, v.minPrice, v.maxPrice])
    dateList.push(dayjs(new Date(v.time)).format('MM/DD HH:mm:ss'))
  })
  return {
    backgroundColor: 'transparent',
    grid: {
      left: '0',
      top: '24px',
      right: '0',
      bottom: '10%'
    },
    tooltip: {
      trigger: 'axis',
      formatter([params]: any) {
        const [index, openPrice, closePrice, minPrice, maxPrice] = params.data
        return (
          `${params.name
          }\n${$t('token.open')
          }: $${$b(openPrice).toPrice()
          }\n${$t('token.close')
          }: $${$b(closePrice).toPrice()
          }\n${$t('token.low')
          }: $${$b(minPrice).toPrice()
          }\n${$t('token.high')
          }: $${$b(maxPrice).toPrice()}`
        )
      },
      extraCssText: 'z-index: 1',
      alwaysShowContent: false,
      hideDelay: 100,
      confine: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: true,
      data: dateList,
      axisLine: {
        show: false
      },
      axisTick: {
        show: false
      },
      axisLabel: {
        color: appStore.semanticColor.text[400],
        fontWeight: 400,
        fontSize: 10,
        lineHeight: 14
      }
    },
    yAxis: {
      type: 'value',
      position: 'left',
      boundaryGap: [0, 0],
      scale: true,
      axisLabel: {
        inside: true,
        color: appStore.semanticColor.text[400],
        fontWeight: 400,
        fontSize: 10
      },
      splitLine: {
        show: false
      }
    },
    series: [
      {
        name: $t('common.price'),
        type: 'candlestick',
        data: dataList,
        itemStyle: {
          color: appStore.semanticColor.state.success['500'],
          color0: appStore.semanticColor.state.error['500'],
          borderColor: appStore.semanticColor.state.success['500'],
          borderColor0: appStore.semanticColor.state.error['500']
        }
      }
    ],
    dataZoom: [{
      type: 'inside',
      start: (dataList.length - 30) / dataList.length * 100,
      end: 100
    }]
  }
}
