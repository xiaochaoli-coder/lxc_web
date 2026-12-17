import type { Bar, EntityId, IChartingLibraryWidget } from '../../../../public/charting_library/charting_library'
import { api_getDenseAreaKLineHistory } from '@valulu/api/dense'
import { api_getPriceTrendKLineHistory } from '@valulu/api/market'
import { useDebounceFn } from '@vueuse/core'
import dayjs from 'dayjs'
import { TimeRange, useTVStore } from '@/stores/tv'
import { alignTimestamp } from '../datafeeds/helpers'

export function usePricePoint(widget: globalThis.ShallowRef<IChartingLibraryWidget | undefined>) {
  // let lastTime: number = 0

  let pointEntities: EntityId[] = []
  let lineEntities: EntityId[] = []
  let linePointEntities: EntityId[] = []
  let trendPointEntities: EntityId[] = []
  let curTrendPointDate: number[] = []
  let cacheAllTrendPoints: any[] = []

  const tvStore = useTVStore()

  const route = useRoute()

  const loadTrendPointsInVisibleRange = useDebounceFn(() => {
    removeTrendPoints()
    curTrendPointDate = []
    const activeChart = widget.value!.activeChart()
    const { from = 0, to = 0 } = activeChart.getVisibleRange()
    // 绘制可视范围内的趋势点
    const visibleRes = cacheAllTrendPoints.filter((item: any) => {
      return item.date >= from * 1000 && item.date <= to * 1000
    })
    visibleRes.forEach((item: any) => {
      createTrendPoint(item)
    })
  }, 500)

  watch(() => widget.value, widget => {
    if (widget) {
      widget.onChartReady(() => {
        const activeChart = widget.activeChart()
        const timeScale = activeChart.getTimeScale()
        const minScale = 22

        timeScale.setBarSpacing(minScale)

        activeChart.getTimeScale().barSpacingChanged().subscribe(
          null,
          (newBarSpacing: number) => {
            pointEntities.forEach(entityId => {
              activeChart.getShapeById(entityId)?.setProperties({
                size: newBarSpacing * 0.5
              })
            })
          }
        )

        activeChart.onDataLoaded().subscribe(
          null,
          () => {
            if (tvStore.lineRange) {
              loadLines()
            }
            if (tvStore.trendRange) {
              loadTrendPoints()
            }
          }
        )

        activeChart.onVisibleRangeChanged().subscribe(null, () => {
          loadTrendPointsInVisibleRange()
        })
      })
    }
  })

  watch(() => tvStore.lineRange, range => {
    if (range) {
      loadLines()
    } else {
      removeLines()
      removePoints()
    }
  })

  watch(() => tvStore.trendRange, range => {
    if (range) {
      loadTrendPoints()
    } else {
      removeTrendPoints()
    }
  })

  async function createPoint(data: any) {
    const activeChart = widget.value!.activeChart()
    const time = alignTimestamp(data.time, activeChart.resolution()) / 1000

    const entityId = await activeChart.createShape({
      time,
      price: Number(data.price)
    }, {
      shape: 'icon',
      overrides: {
        color: '#178C4E',
        size: activeChart.getTimeScale().barSpacing() * 0.5
      },
      icon: 0xF067,
      disableSave: true,
      disableSelection: true,
      lock: true,
      zOrder: 'top'
    })
    pointEntities.push(entityId)
  }

  function removePoints() {
    const activeChart = widget.value!.activeChart()
    pointEntities.forEach(entityId => {
      activeChart.removeEntity(entityId)
    })
    pointEntities = []
  }

  function loadLines(bars?: Bar[]) {
    // if (bars) {
    //   lastTime = Math.max(lastTime, bars[bars.length - 1].time)
    // }

    const beginTime = getStartTime(tvStore.lineRange!)
    const endTime = dayjs().unix() * 1000
    console.log('loadLines', beginTime, endTime)
    api_getDenseAreaKLineHistory({
      beginTime,
      endTime,
      vsTokenId: route.query.keyword || tvStore.appTvKeyword
    }).then(res => {
      removeLines()
      removePoints()
      // 绘制点
      res.forEach((item: any) => {
        createPoint(item)
      })
      // 绘制线
      const lineData: any[] = res.filter((item: any) => item.type === 2)
      lineData.sort((a: any, b: any) => a.time - b.time)
      lineData.forEach((item, index) => {
        createLine(item, index === lineData.length - 1)
      })
    })
  }

  async function createLine(data: any, isLast: boolean) {
    const activeChart = widget.value!.activeChart()
    const start = alignTimestamp(data.time, activeChart.resolution()) / 1000
    const end = alignTimestamp(dayjs(data.time).add(2, 'day').unix() * 1000, activeChart.resolution()) / 1000

    if (isLast) {
      // 画结束点
      const linePointEntityId = await activeChart.createMultipointShape([
        {
          time: end,
          price: Number(data.price)
        },
        {
          time: end,
          price: Number(data.price)
        }
      ], {
        shape: 'price_note',
        overrides: {
          lineColor: 'transparent',
          priceLabelBackgroundColor: 'transparent',
          priceLabelBorderColor: 'transparent',
          priceLabelTextColor: '#178C4E'
        },
        text: data.price,
        disableSave: true,
        disableSelection: true,
        lock: true,
        zOrder: 'top'
      })

      const linePoint = activeChart.getShapeById(linePointEntityId)
      linePoint.setProperties({
        textColor: '#178C4E'
      })

      linePointEntities.push(linePointEntityId)
    }

    // 画线
    const lineEntityId = await activeChart.createMultipointShape([
      {
        time: start,
        price: Number(data.price)
      },
      {
        time: end,
        price: Number(data.price)
      }
    ], {
      shape: 'trend_line',
      disableSave: true,
      disableSelection: true,
      lock: true,
      zOrder: 'top',
      overrides: {
        linecolor: '#178C4E'
      }
    })
    lineEntities.push(lineEntityId)
  }

  function removeLines() {
    const activeChart = widget.value!.activeChart()
    lineEntities.forEach(entityId => {
      activeChart.removeEntity(entityId)
    })
    lineEntities = []

    linePointEntities.forEach(entityId => {
      activeChart.removeEntity(entityId)
    })
    linePointEntities = []
  }

  function loadTrendPoints() {
    const beginTime = getStartTime(tvStore.trendRange!)
    const endTime = dayjs().unix() * 1000
    
    cacheAllTrendPoints = []
    api_getPriceTrendKLineHistory({
      beginTime,
      endTime,
      vsTokenId: route.query.keyword || tvStore.appTvKeyword
    }).then(res => {
      // 缓存全部趋势点数据，用于可视范围内绘制(可视范围变化后重新绘制)
      cacheAllTrendPoints = res
      loadTrendPointsInVisibleRange()
    })
  }

  async function createTrendPoint(data: any) {
    const activeChart = widget.value!.activeChart()
    const time = alignTimestamp(data.date, activeChart.resolution()) / 1000
    if (curTrendPointDate.includes(time)) {
      return
    }
    curTrendPointDate.push(time)
    const entityId = await activeChart.createShape({
      time,
      channel: data.priceMarketType === 1 ? 'low' : 'high'
    }, {
      shape: data.priceMarketType === 1 ? 'arrow_up' : 'arrow_down',
      overrides: {
        arrowColor: data.priceMarketType === 1 ? '#1fc16b' : '#fb3748'
      },
      disableSave: true,
      disableSelection: true,
      lock: true,
      zOrder: 'top'
    })
    trendPointEntities.push(entityId)
  }

  function removeTrendPoints() {
    const activeChart = widget.value!.activeChart()
    trendPointEntities.forEach(entityId => {
      activeChart.removeEntity(entityId)
    })
    trendPointEntities = []
  }

  function getStartTime(range: TimeRange) {
    switch (range) {
      case TimeRange.D1:
        return dayjs().subtract(1, 'day').unix() * 1000
      case TimeRange.D3:
        return dayjs().subtract(3, 'day').unix() * 1000
      case TimeRange.D5:
        return dayjs().subtract(5, 'day').unix() * 1000
      case TimeRange.D7:
        return dayjs().subtract(7, 'day').unix() * 1000
      case TimeRange.D15:
        return dayjs().subtract(15, 'day').unix() * 1000
      case TimeRange.D30:
        return dayjs().subtract(30, 'day').unix() * 1000
      case TimeRange.D60:
        return dayjs().subtract(60, 'day').unix() * 1000
      case TimeRange.D90:
        return dayjs().subtract(90, 'day').unix() * 1000
    }
  }

  return { loadLines, loadTrendPoints }
}
