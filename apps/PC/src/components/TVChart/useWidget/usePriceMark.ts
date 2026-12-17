import type { IChartingLibraryWidget, Mark } from '../../../../public/charting_library/charting_library'
import { api_getPriceTrendKLineHistory } from '@valulu/api/market'
import { useDebounceFn } from '@vueuse/core'
import dayjs from 'dayjs'
import { TimeRange, useTVStore } from '@/stores/tv'
import DataFeed from '../datafeeds'
import { alignTimestamp } from '../datafeeds/helpers'

export function usePriceMark(widget: globalThis.ShallowRef<IChartingLibraryWidget | undefined>) {
  const tvStore = useTVStore()
  const route = useRoute()
  let cachePriceMarks: any[] = []
  let curTrendPointDate: number = 0
  let trendMarks: Mark[] = []

  const loadTrendMarksInVisibleRange = useDebounceFn(() => {
    curTrendPointDate = 0
    trendMarks = []
    const activeChart = widget.value!.activeChart()
    const { from = 0, to = 0 } = activeChart.getVisibleRange()
    activeChart.clearMarks()
    // 绘制可视范围内的趋势点
    const visibleRes = cachePriceMarks.filter((item: any) => {
      return item.date >= from * 1000 && item.date <= to * 1000
    })
    visibleRes.forEach((item: any) => {
      const mark = createTrendMark(item)
      if (mark) {
        trendMarks.push(mark)
      }
    })
    console.log('绘制价格标记', trendMarks)
    DataFeed.getMarksCallback && DataFeed.getMarksCallback(trendMarks)
  }, 500)
  
  watch(() => widget.value, widget => {
    if (widget) {
      widget.onChartReady(() => {
        const activeChart = widget.activeChart()
        const timeScale = activeChart.getTimeScale()
        const minScale = 12
        timeScale.setBarSpacing(minScale)

        activeChart.onDataLoaded().subscribe(
          null,
          () => {
            if (tvStore.trendRange) {
              loadPriceMarks()
            }
          }
        )

        activeChart.onVisibleRangeChanged().subscribe(null, () => {
          loadTrendMarksInVisibleRange()
        })
      })
    }
  })

  watch(() => tvStore.trendRange, range => {
    if (range) {
      loadPriceMarks()
    } else {
      clearPriceMarks()
    }
  })

  function loadPriceMarks() {
    // 加载价格标记
    const beginTime = getStartTime(tvStore.trendRange!)
    const endTime = dayjs().unix() * 1000
    
    cachePriceMarks = []
    api_getPriceTrendKLineHistory({
      beginTime,
      endTime,
      vsTokenId: route.query.keyword || tvStore.appTvKeyword
    }).then(res => {
      // 缓存全部趋势点数据，用于可视范围内绘制(可视范围变化后重新绘制)
      cachePriceMarks = res
      loadTrendMarksInVisibleRange()
    })
  }

  function clearPriceMarks() {
    cachePriceMarks = []
    const activeChart = widget.value!.activeChart()
    activeChart.clearMarks()
  }

  function createTrendMark(data: any): Mark | undefined {
    const activeChart = widget.value!.activeChart()
    const time = alignTimestamp(data.date, activeChart.resolution()) / 1000
    if (time === curTrendPointDate) {
      return
    }
    function genId(prefix = ''): string {
      const id = Math.random().toString(36).slice(2, 10)
      return prefix ? `${prefix}-${id}` : id
    }
    curTrendPointDate = time
    const upIcon = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMTAuOTk1OSAzLjI1TDEyLjk5NTkgMy4yNUwxMi45OTU5IDIwLjc1TDEwLjk5NTkgMjAuNzVMMTAuOTk1OSAzLjI1WiIgZmlsbD0iIzFmYzE2YiIvPjxwYXRoIGQ9Ik0xMiAxLjgzNTk0TDIxLjQ1NyAxMS4yOTNMMjAuMDQzIDEyLjcwN0wxMiA0LjY2NDA2TDMuOTU3MDMgMTIuNzA3TDIuNTQyOTcgMTEuMjkzTDEyIDEuODM1OTRaIiBmaWxsPSIjMWZjMTZiIi8+PC9zdmc+'
    const downIcon = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMTMuMDA0MSAyMC43NUwxMS4wMDQxIDIwLjc1TDExLjAwNDEgMy4yNUwxMy4wMDQxIDMuMjVMMTMuMDA0MSAyMC43NVoiIGZpbGw9IiNmYjM3NDgiLz48cGF0aCBkPSJNMTIgMjIuMTY0MUwyLjU0Mjk3IDEyLjcwN0wzLjk1NzAzIDExLjI5M0wxMiAxOS4zMzU5TDIwLjA0MyAxMS4yOTNMMjEuNDU3IDEyLjcwN0wxMiAyMi4xNjQxWiIgZmlsbD0iI2ZiMzc0OCIvPjwvc3ZnPg=='
    
    return {
      id: genId('price-mark'),
      time,
      color: {
        border: data.priceMarketType === 1 ? '#1fc16b' : '#fb3748',
        background: 'transparent'
      },
      text: '',
      label: data.priceMarketType === 1 ? 'up' : 'down',
      labelFontColor: '',
      minSize: 10,
      borderWidth: 1,
      hoveredBorderWidth: 1,
      imageUrl: data.priceMarketType === 1 ? upIcon : downIcon
    }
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
  return {
    loadPriceMarks
  }
}
