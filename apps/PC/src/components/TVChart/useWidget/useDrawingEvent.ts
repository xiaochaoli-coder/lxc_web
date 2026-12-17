import type { DrawingEventType, EntityId, IChartingLibraryWidget, LineToolState } from '../../../../public/charting_library/charting_library'
import { StorageKeyType } from '@valulu/enums'
import { useDebounceFn, useLocalStorage } from '@vueuse/core'
import { watch } from 'vue'
import { useAppStore } from '@/stores/app'
import { postTvChartCacheDrawing } from '@/views/appTvChart/bridge/post'

interface DrawingCache {
  symbol: string
  sources: LineToolState[]
}

const MAX_CACHE = 10
const SAVE_DEBOUNCE_MS = 500

export function useDrawingEvent(widget: globalThis.ShallowRef<IChartingLibraryWidget | undefined>) {
  const drawings = useLocalStorage<DrawingCache[]>(StorageKeyType.TV_DRAWINGS, [], { deep: true })
  const appStore = useAppStore()

  // 创建
  function onDrawingCreate(sourceId: EntityId, symbol: string) {
    const activeChart = widget.value!.activeChart()
    const source = activeChart.getLineToolsState().sources?.get(sourceId)

    if (!source) return
    // console.log('创建darwing', source)

    const existItem = drawings.value.find(item => item.symbol === symbol)
    if (existItem) {
      existItem.sources.push(source)
    } else {
      drawings.value.push({
        symbol,
        sources: [source]
      })
      if (drawings.value.length > MAX_CACHE) {
        drawings.value.shift()
      }
    }
  }

  // 删除
  function onDrawingRemove(sourceId: EntityId, symbol: string) {
    const symbolIndex = drawings.value.findIndex(item => item.symbol === symbol)

    // 兼容关键价格的删除
    if (!drawings.value[symbolIndex]?.sources) return

    const sourceIndex = drawings.value[symbolIndex].sources.findIndex(item => item.id === sourceId)
    if (sourceIndex !== -1) {
      drawings.value[symbolIndex].sources.splice(sourceIndex, 1)
    }

    if (drawings.value[symbolIndex].sources.length === 0) {
      drawings.value.splice(symbolIndex, 1)
    }
  }

  const onDrawingSave = useDebounceFn((sourceId: EntityId, symbol: string) => {
    const symbolItem = drawings.value.find(item => item.symbol === symbol)
    if (!symbolItem) return

    const state: any = symbolItem.sources.find(item => item.id === sourceId)?.state
    if (!state) return

    const activeChart = widget.value!.activeChart()
    const shape = activeChart.getShapeById(sourceId)

    // console.log(`获取${sourceId}的points`, shape.getPoints())
    const shapePoints = shape.getPoints()

    state.points.forEach((item: any, index: number) => {
      item.time_t = shapePoints[index].time
      item.price = shapePoints[index].price
    })

    // console.log(`获取${sourceId}的properties`, shape.getProperties(), JSON.stringify(shape.getProperties()))
    const properties = shape.getProperties()

    Object.keys(state.state).forEach(key => {
      if (properties[key]) {
        state.state[key] = properties[key]
      }
    })
  }, SAVE_DEBOUNCE_MS)

  async function subscribeDrawing() {
    widget.value!.subscribe('drawing_event', (sourceId: EntityId, drawingEventType: DrawingEventType) => {
      const activeChart = widget.value!.activeChart()
      const symbol = activeChart.symbol()

      if (drawingEventType === 'remove') {
        onDrawingRemove(sourceId, symbol)
      } else if (drawingEventType === 'create') {
        onDrawingCreate(sourceId, symbol)
      } else if (['properties_changed', 'points_changed'].includes(drawingEventType)) {
        onDrawingSave(sourceId, symbol)
      }
    })
  }

  watch(drawings, () => {
    console.log('当前运行平台是否是app', appStore.isRunInApp)
    if (!appStore.isRunInApp) return
    console.log('图表的绘图发生变化，向app发送消息', drawings.value)
    postTvChartCacheDrawing(drawings.value)
  }, { deep: true })

  return { subscribeDrawing }
}
