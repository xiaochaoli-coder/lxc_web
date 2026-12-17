import { PostEventType } from './enum'

function makePostMessage(eventType: PostEventType) {
  return (...args: any[]) => {
    const message = {
      eventType,
      data: JSON.stringify(args)
    }
    return window.parent.postMessage(JSON.stringify(message), '*')
  }
}

export const postMessageSwicthFullScreen = makePostMessage(PostEventType.SWITCH_FULL_SCREEN)
export const postTvChartReady = makePostMessage(PostEventType.TV_CHART_READY)
export const postSelectNoPermission = makePostMessage(PostEventType.SELECT_NO_PERMISSION)
export const postTvChartLoaded = makePostMessage(PostEventType.TV_CHART_LOADED)
export const postTvChartStudyUpdate = makePostMessage(PostEventType.TV_CHART_STUDY_UPDATE)
export const postHttpResError = makePostMessage(PostEventType.HTTP_RES_ERROR)
export const postHttpResThrow = makePostMessage(PostEventType.HTTP_RES_THROW)
export const postTvChartRealTimePrice = makePostMessage(PostEventType.TV_CHART_REAL_TIME_PRICE)
export const postTvChartCacheDrawing = makePostMessage(PostEventType.TV_CHART_CACHE_DRAWING)
export const postTvChartCacheSetting = makePostMessage(PostEventType.TV_CHART_CACHE_SETTING)
export const postTvChartCacheResolution = makePostMessage(PostEventType.TV_CHART_CACHE_RESOLUTION)
export const postTvChartCacheTrendRange = makePostMessage(PostEventType.TV_CHART_CACHE_TREND_RANGE)
export const postTvChartCacheLineRange = makePostMessage(PostEventType.TV_CHART_CACHE_LINE_RANGE)
export const postTvChartCacheSelectedTrendRange = makePostMessage(PostEventType.TV_CHART_CACHE_SELECTED_TREND_RANGE)
export const postTvChartCacheSelectedLineRange = makePostMessage(PostEventType.TV_CHART_CACHE_SELECTED_LINE_RANGE)
