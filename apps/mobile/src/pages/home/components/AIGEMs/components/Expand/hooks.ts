import type { EChartsOption } from 'echarts'
import type { YAXisOption } from 'echarts/types/dist/shared'
import Color from 'color'
import dayjs from 'dayjs'
import { useAppStore } from '@/stores/app'
import { $b, $t } from '@/utils'

export function useOption() {
  const SERIES_PRICE = $t('common.price')
  const SERIES_MAX_NET_INFLOW = $t('common.whalesHolding')
  const SERIES_SCORE = $t('common.AIScore')
  const isMaxNetInflow = ref(true)

  const appStore = useAppStore()

  const margin = 4
  const defaultYAxis: Array<YAXisOption> = [
    {
      // name: SERIES_PRICE,
      axisLabel: {
        margin,
        color: appStore.semanticColor.text['800'],
        fontWeight: 400,
        fontSize: 12
      },
      splitLine: {
        lineStyle: {
          color: appStore.semanticColor.border['200'],
          type: 'dashed'
        }
      },
      nameTextStyle: {
        align: 'right',
        padding: [0, margin, 0, 0]
      }
    },
    {
      // name: SERIES_MAX_NET_INFLOW,
      axisLabel: {
        margin,
        color: appStore.semanticColor.text['800'],
        fontWeight: 400,
        fontSize: 12,
        formatter: (value: number) => {
          return $b(value).toFormatKMB({ decimalPlaces: 0 })
        }
      },
      splitLine: {
        lineStyle: {
          color: appStore.semanticColor.border['200'],
          type: 'dashed'
        }
      },
      nameTextStyle: {
        align: 'left',
        padding: [0, 0, 0, margin]
      }
    }
  ]

  function getOption(list: Array<any>): EChartsOption {
    const xAxisData = list.map(v => v.date)
    const priceData = list.map(v => Number(v.price))
    const maxNetInflowData = list.map(v => Number(v.maxInflow))
    const scoreData = list.map(v => Number(v.score))

    return {
      grid: {
        left: '0',
        right: '0',
        top: '24px',
        bottom: '52px'
      },
      legend: {
        top: '0',
        // 初始选中状态（固定系列必须选中，其他两个互斥）
        selected: {
          [SERIES_PRICE]: true,
          [SERIES_MAX_NET_INFLOW]: true,
          [SERIES_SCORE]: false
        },
        textStyle: {
          color: appStore.semanticColor.text['950'],
          fontWeight: 400,
          fontSize: 12
        }
      },
      tooltip: {
        renderMode: 'richText',
        trigger: 'axis',
        padding: 8, // 设置内边距
        confine: true,
        formatter(params) {
          if (!Array.isArray(params)) return ''
          const x = Number((params[0] as any).axisValue)
          return `${dayjs(x).format('YYYY-MM-DD HH:mm')}`
            + `\n${params[0].seriesName}: $${params[0].value}`
            + `\n${params[1].seriesName}: $${$b(params[1].value as number).toFormatKMB()}`
        }
      },
      xAxis: {
        type: 'category',
        boundaryGap: true, // ['20%', '20%'],
        data: xAxisData,
        axisLine: {
          show: true,
          onZero: false,
          lineStyle: {
            color: appStore.semanticColor.border['200']
          }
        },
        axisLabel: {
          margin: 16,
          color: appStore.semanticColor.text['500'],
          fontWeight: 400,
          fontSize: 12,
          formatter(value: string) {
            return dayjs(Number(value)).format('MM/DD')
          }
        }
      },
      yAxis: defaultYAxis,
      series: [
        {
          name: SERIES_PRICE,
          type: 'line',
          smooth: true,
          data: priceData,
          itemStyle: {
            opacity: 0
          },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                {
                  offset: 0.2,
                  color: Color(appStore.semanticColor.state['brand-1']['400']).alpha(1).toString()
                },
                {
                  offset: 1,
                  color: Color(appStore.semanticColor.state['brand-1']['200']).alpha(0).toString()
                }
              ],
              global: false // 缺省为 false
            }
          },
          tooltip: {
            valueFormatter(value: any) {
              return `$${$b(value).toPrice({ ellipsis: false })}`
            }
          },
          markPoint: {
            // data: markPointData // todo
          },
          animation: false
        },
        {
          name: SERIES_MAX_NET_INFLOW,
          type: 'line',
          smooth: true,
          yAxisIndex: 1,
          data: maxNetInflowData,
          itemStyle: {
            color: appStore.semanticColor.state.success['500'],
            opacity: 0 // visualMap颜色相反
          },
          tooltip: {
            valueFormatter(value: any) {
              return `$${$b(value).toFormatKMB()}`
            }
          },
          showSymbol: false,
          animation: false
        },
        {
          name: SERIES_SCORE,
          type: 'line',
          smooth: true,
          yAxisIndex: 1,
          data: scoreData,
          itemStyle: {
            color: appStore.semanticColor.state['brand-3']['500'],
            opacity: 0
          },
          showSymbol: false,
          animation: false
        }
      ],
      visualMap: [
        {
          show: false,
          dimension: 1,
          seriesIndex: [1],
          pieces: [
            {
              lte: 0,
              color: appStore.semanticColor.state.success['500']
            },
            {
              gt: Number.MIN_VALUE,
              color: appStore.semanticColor.state.error['500']
            }
          ]
        }
      ],
      dataZoom: {
        type: 'slider',
        bottom: '8px',
        moveHandleSize: 8,
        start: 0,
        end: 100,
        height: '8px', // 组件高度
        showDataShadow: false, // 缩略阴影数据趋势是否显示
        labelFormatter(value) {
          return dayjs(value).format('MM/DD')
        },
        borderColor: 'none',
        backgroundColor: appStore.semanticColor.border['100']
      }
    }
  }

  function onLegendSelectChanged(params: any, setOption: (...args: Array<any>) => any) {
    const selected = params.selected
    const clickedName = params.name

    // 1. 确保"固定显示系列"始终被选中
    if (clickedName === SERIES_PRICE) {
      if (!selected[SERIES_PRICE]) {
        // 强制重新选中
        selected[SERIES_PRICE] = true
        setOption({
          legend: { selected },
          series: [{ name: SERIES_PRICE, animation: false }]
        })
      }
      return
    }

    // 2. 处理两个可选系列的互斥逻辑
    if (clickedName === SERIES_MAX_NET_INFLOW || clickedName === SERIES_SCORE) {
      const otherName = clickedName === SERIES_MAX_NET_INFLOW ? SERIES_SCORE : SERIES_MAX_NET_INFLOW
      let animation = true
      // 如果当前点击的是关闭操作
      if (!selected[clickedName]) {
        // 阻止关闭，强制两个系列中至少一个开启
        selected[clickedName] = true
        animation = false
      } else {
        // 如果当前点击的是开启操作，关闭另一个
        selected[otherName] = false
      }

      isMaxNetInflow.value = clickedName === SERIES_MAX_NET_INFLOW
      // const yAxis1Name = clickedName === SERIES_MAX_NET_INFLOW ? '最大净流入' : '评分';
      setOption({
        legend: { selected },
        yAxis: [
          defaultYAxis[0],
          {
            ...defaultYAxis[1]
            // name: clickedName
          }
        ]
      })
    }
  }

  return {
    getOption,
    onLegendSelectChanged
  }
}
