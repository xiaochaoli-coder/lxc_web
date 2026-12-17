import type { Overrides } from '../../../../public/charting_library/charting_library'
import { useAppStore } from '@/stores/app'

const appStore = useAppStore()

export function getPanePropsOverrides(bgColor?: string, vColor?: string, hColor?: string, bgType?: string): Overrides {
  // 没有缓存样式取默认值
  if (!bgColor && !vColor && !hColor && !bgType) {
    return {
      'paneProperties.background': appStore.semanticColor.bg['000'],
      'paneProperties.vertGridProperties.color': appStore.semanticColor.border['50'],
      'paneProperties.horzGridProperties.color': appStore.semanticColor.border['50'],
      'paneProperties.backgroundType': 'solid'
    }
  }
  // 有缓存，如果修改则不覆写
  const props: Overrides = {}
  props['paneProperties.backgroundType'] = bgType === 'solid' ? 'solid' : bgType as string
  props['paneProperties.background'] = ['#ffffff', '#181b25'].includes(bgColor as string) ? appStore.semanticColor.bg['000'] : bgColor as string
  props['paneProperties.vertGridProperties.color'] = ['#f5f7fa', '#222530'].includes(vColor as string) ? appStore.semanticColor.border['50'] : vColor as string
  props['paneProperties.horzGridProperties.color'] = ['#f5f7fa', '#222530'].includes(hColor as string) ? appStore.semanticColor.border['50'] : hColor as string
  return props
}

export function getScalePropsOverrides(scaleTextColor?: string, scaleLineColor?: string, scaleFontSize?: number) {
  // 没有缓存样式取默认值
  if (!scaleTextColor && !scaleLineColor && !scaleFontSize) {
    return {
      'scalesProperties.textColor': appStore.semanticColor.text['600'],
      'scalesProperties.lineColor': appStore.semanticColor.border['50'],
      'scalesProperties.fontSize': appStore.isRunInApp ? 10 : 12
    }
  }
  // 有缓存，如果修改则不覆写
  const props: Overrides = {}
  props['scalesProperties.fontSize'] = scaleFontSize as number
  props['scalesProperties.textColor'] = ['#cacfd8', '#525866'].includes(scaleTextColor as string) ? appStore.semanticColor.text['600'] : scaleTextColor as string
  props['scalesProperties.lineColor'] = ['#222530', '#f5f7fa'].includes(scaleLineColor as string) ? appStore.semanticColor.border['50'] : scaleLineColor as string
  return props
}

export function getOverrides(): Overrides {
  return {
    // 美国线颜色
    'mainSeriesProperties.barStyle.upColor': appStore.semanticColor.state.success['500'],
    'mainSeriesProperties.barStyle.downColor': appStore.semanticColor.state.error['500'],
    // K线颜色
    'mainSeriesProperties.candleStyle.upColor': appStore.semanticColor.state.success['500'],
    'mainSeriesProperties.candleStyle.downColor': appStore.semanticColor.state.error['500'],
    'mainSeriesProperties.candleStyle.borderUpColor': appStore.semanticColor.state.success['500'],
    'mainSeriesProperties.candleStyle.borderDownColor': appStore.semanticColor.state.error['500'],
    'mainSeriesProperties.candleStyle.wickUpColor': appStore.semanticColor.state.success['500'],
    'mainSeriesProperties.candleStyle.wickDownColor': appStore.semanticColor.state.error['500'],
    // 空心K线颜色
    'mainSeriesProperties.hollowCandleStyle.upColor': appStore.semanticColor.state.success['500'],
    'mainSeriesProperties.hollowCandleStyle.downColor': appStore.semanticColor.state.error['500'],
    'mainSeriesProperties.hollowCandleStyle.wickUpColor': appStore.semanticColor.state.success['500'],
    'mainSeriesProperties.hollowCandleStyle.wickDownColor': appStore.semanticColor.state.error['500'],
    // 柱状图颜色
    'mainSeriesProperties.columnStyle.upColor': appStore.semanticColor.state.success['500'],
    'mainSeriesProperties.columnStyle.downColor': appStore.semanticColor.state.error['500']
  }
}
