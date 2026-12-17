export enum ReceiveEventType {
  TV_CHART_INIT_INFO = 'tv_chart_init_info',
  INJECT_TOKEN = 'inject_token',
  SET_LOCALE = 'set_locale',
  SET_THEME = 'set_theme',
  COIN_KEYWORD = 'coin_keyword',
  LOGIN_STATUS = 'login_status'
}
export enum PostEventType {
  TV_CHART_READY = 'tv_chart_ready',
  TV_CHART_LOADED = 'tv_chart_loaded',
  SWITCH_FULL_SCREEN = 'switch_full_screen',
  SELECT_NO_PERMISSION = 'select_no_permission',
  TV_CHART_STUDY_UPDATE = 'tv_chart_study_update',
  HTTP_RES_ERROR = 'http_res_error',
  HTTP_RES_THROW = 'http_res_throw',
  TV_CHART_REAL_TIME_PRICE = 'tv_chart_real_time_price',
  TV_CHART_CACHE_DRAWING = 'tv_chart_cache_drawing',
  TV_CHART_CACHE_SETTING = 'tv_chart_cache_setting',
  TV_CHART_CACHE_RESOLUTION = 'tv_chart_cache_resolution',
  TV_CHART_CACHE_TREND_RANGE = 'tv_chart_cache_trend_range',
  TV_CHART_CACHE_LINE_RANGE = 'tv_chart_cache_line_range',
  TV_CHART_CACHE_SELECTED_TREND_RANGE = 'tv_chart_cache_selected_trend_range',
  TV_CHART_CACHE_SELECTED_LINE_RANGE = 'tv_chart_cache_selected_line_range'
}
