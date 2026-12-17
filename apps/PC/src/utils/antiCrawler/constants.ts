/** 聚合窗口时长（毫秒） */
export const WINDOW_MS = 5 * 60 * 1000

/** 定时上报间隔（毫秒） */
export const REPORT_INTERVAL_MS = WINDOW_MS

/** 聚合窗口秒数 */
export const WINDOW_SECONDS = WINDOW_MS / 1000

/** 会话超时（毫秒），与 analytics 一致 */
export const SESSION_TIMEOUT_MS = 30 * 60 * 1000

export const ANTI_CRAWLER_REPORT_PATH = '/api/risk/anti-crawler/frontend-behavior/report'

export const INITIAL_RETRY_BACKOFF_MS = 1000
export const MAX_RETRY_BACKOFF_MS = 30 * 1000
export const RATE_LIMIT_BACKOFF_MS = 60 * 1000

export const ENABLE_LOG = false
