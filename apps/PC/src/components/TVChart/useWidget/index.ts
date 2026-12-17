import type { StorageValueType } from '@valulu/enums'
import type { Bar, ChartData, ChartingLibraryWidgetOptions, IChartingLibraryWidget, Overrides, ThemeName, Timezone } from '../../../../public/charting_library'
import { StorageKeyType } from '@valulu/enums'
import { useDebounceFn, useLocalStorage } from '@vueuse/core'
import { useAppStore } from '@/stores/app'
import { VLocalStorage } from '@/utils/storage'
import { postTvChartLoaded } from '@/views/appTvChart/bridge/post'
import { widget as Widget } from '../../../../public/charting_library'
import Datafeed from '../datafeeds/index'
import SaveLoadAdapter from '../saveLoadAdapter'
import { custom_formatters } from './custom_formatters'
import { disabled_features } from './disabled_features'
import { enabled_features } from './enabled_features'
import { getOverrides, getPanePropsOverrides, getScalePropsOverrides } from './overrides'
import { useDrawingEvent } from './useDrawingEvent'
import { usePricePoint } from './usePricePoint'
import { useStudies } from './useStudies'
import { useWatermark } from './useWatermark'

type RequiredKeys = 'symbol' | 'interval' | 'container' | 'theme' | 'locale'

type TVChartWidgetOptions = Required<Pick<ChartingLibraryWidgetOptions, RequiredKeys>> & Partial<Omit<ChartingLibraryWidgetOptions, RequiredKeys>>

//  默认配置
const defaultOptions = {
  library_path: '/charting_library/',
  custom_css_url: '/tv.theme.css',
  timezone: Intl.DateTimeFormat().resolvedOptions().timeZone as Timezone,
  fullscreen: false,
  autosize: true,
  auto_save_delay: 0.5,
  load_last_chart: true,
  custom_formatters,
  enabled_features,
  disabled_features
} as ChartingLibraryWidgetOptions

export function useWidget() {
  const appStore = useAppStore()

  const resolution = useLocalStorage<StorageValueType[StorageKeyType.TV_RESOLUTION]>(StorageKeyType.TV_RESOLUTION, '1')

  const widget = shallowRef<IChartingLibraryWidget>()

  const chartLoaded = ref(false)

  const { restoreStudies } = useStudies(widget)
  const { createWatermark } = useWatermark()
  const { subscribeDrawing } = useDrawingEvent(widget)
  const { loadPoints, loadLines } = usePricePoint(widget)

  const autoSaveChart = useDebounceFn(() => {
    // 自动保存图表逻辑
    widget.value?.saveChartToServer(() => {
      console.log('💾 [AutoSave] 图表已自动保存')
    }, (error: any) => {
      console.error('💾 [AutoSave] 图表保存失败:', error)
    }, { defaultChartName: 'valulu_tv_chart' })
  }, 500)

  function historyLoadedCallback(bars: Bar[]) {
    // 第一次加载 K 线历史记录，
  }

  const datafeed = new Datafeed(historyLoadedCallback)

  // 代理 iframe 事件
  let stopProxyFn: any
  function proxyIframeEvents(iframe?: HTMLIFrameElement) {
    const doc = iframe?.contentDocument || iframe?.contentWindow?.document
    if (!doc) {
      return
    }

    const handler = (event: Event) => {
      const newEvent = new Event(event.type, { bubbles: true })
      document.dispatchEvent(newEvent)
    }

    const proxyEvents: Array<keyof DocumentEventMap> = ['click', 'mousedown', 'mouseup']

    proxyEvents.forEach(eventType => {
      doc.addEventListener(eventType, handler)
    })

    return () => {
      proxyEvents.forEach(eventType => {
        if (doc) {
          doc.removeEventListener(eventType, handler)
        }
      })
    }
  }

  async function onChartReady(widget: IChartingLibraryWidget) {
    restoreStudies()
    subscribeDrawing()
    createWatermark(widget)
    // 触发自动缓存图表相关信息
    widget.subscribe('onAutoSaveNeeded', autoSaveChart)

    widget.activeChart()?.onIntervalChanged().subscribe(null, interval => {
      resolution.value = interval
    })
    if (appStore.isRunInApp) {
      widget.activeChart().getTimeScale().setRightOffset(2)
    }
    chartLoaded.value = true
  }

  function initWidget(options: TVChartWidgetOptions) {
    chartLoaded.value = false
    if (appStore.isRunInApp) {
      defaultOptions.enabled_features?.push('hide_left_toolbar_by_default')
    }
    widget.value = new Widget({
      ...defaultOptions,
      ...options,
      datafeed,
      save_load_adapter: new SaveLoadAdapter()
    })

    widget.value.onChartReady(() => {
      changeTheme()
      stopProxyFn = proxyIframeEvents((options.container as HTMLElement).getElementsByTagName('iframe')[0])

      onChartReady(widget.value!)
      postTvChartLoaded()
    })
  }

  function getCacheProps() {
    const localChart = VLocalStorage.get(StorageKeyType.LOCAL_CHART_KEY) as ChartData[]
    const chartContent = JSON.parse(localChart[0].content)
    const detail = JSON.parse(chartContent.content)
    const chartProps = detail.charts[0].chartProperties
    const mainProps = detail.charts[0].panes[0].sources[0].state
    const scaleProps = detail.charts[0].chartProperties.scalesProperties
    return {
      bgColor: chartProps.paneProperties.background,
      vColor: chartProps.paneProperties.horzGridProperties.color,
      hColor: chartProps.paneProperties.vertGridProperties.color,
      bgType: chartProps.paneProperties.backgroundType,
      scaleTextColor: scaleProps.textColor,
      scaleLineColor: scaleProps.lineColor,
      scaleFontSize: scaleProps.fontSize,
      mainSeriesProps: pickProps(Object.keys(getOverrides()), mainProps)
    }
  }

  function pickProps(key: string[], source: any) {
    const props: any = {}
    key.forEach((item: string) => {
      const path = item.split('.')
      let value = source
      for (let i = 1; i < path.length; i++) {
        value = value[path[i]]
      }
      props[item] = value
    })
    return props
  }

  async function changeTheme(theme?: ThemeName) {
    if (theme) {
      await widget.value?.changeTheme(theme)
    }
    const overrideProps: Overrides = {}
    // 动态样式需要单独处理，只有在用户修改后才不进行覆写，静态颜色直接走缓存即可
    if (VLocalStorage.get(StorageKeyType.LOCAL_CHART_KEY)) {
      // 取出缓存样式
      const { bgColor, vColor, hColor, bgType, scaleTextColor, scaleLineColor, scaleFontSize, mainSeriesProps } = getCacheProps()
      Object.assign(overrideProps, getPanePropsOverrides(bgColor, vColor, hColor, bgType))
      Object.assign(overrideProps, mainSeriesProps)
      Object.assign(overrideProps, getScalePropsOverrides(scaleTextColor, scaleLineColor, scaleFontSize))
    } else {
      Object.assign(overrideProps, getPanePropsOverrides())
      Object.assign(overrideProps, getScalePropsOverrides())
      Object.assign(overrideProps, getOverrides())
    }

    setTimeout(() => {
      widget.value?.applyOverrides(overrideProps)
    })
  }

  onUnmounted(() => {
    stopProxyFn?.()
    stopProxyFn = null
  })

  return {
    widget,
    datafeed,
    chartLoaded,
    initWidget,
    changeTheme
  }
}
