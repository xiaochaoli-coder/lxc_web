/** 单次 /api/analytics/collect 请求最多携带的事件条数；与接口上限一致（19002），也用于队列满时触发 flush */
export const BATCH_SIZE = 50

/** 定时批量上报间隔（毫秒）；init() 中 setInterval 周期，到期自动 flush 内存队列 */
export const FLUSH_INTERVAL_MS = 5 * 60 * 1000

/** GA4 会话超时（毫秒）；resolveSession 判定 sessionId 是否过期，超时后生成新 sessionId（30 分钟规则） */
export const SESSION_TIMEOUT_MS = 30 * 60 * 1000

/**
 * 事件 params.engagement_time_msec 的兜底值（毫秒）；
 * 首个事件或间隔过短时使用；缺失会导致事件不落 GA4（见埋点文档 §4.2）
 */
export const DEFAULT_ENGAGEMENT_MS = 100

/** 命中限流（19010）后的重试等待时间（毫秒）；scheduleRetry(isRateLimit=true) 使用 */
export const RATE_LIMIT_BACKOFF_MS = 60 * 1000

/** 普通失败（19009 / 5xx 等）指数退避的上限（毫秒）；delay = min(INITIAL * 2^n, MAX) */
export const MAX_RETRY_BACKOFF_MS = 30 * 1000

/** 普通失败重试的初始退避时间（毫秒）；随 retryAttempt 指数增长直至 MAX_RETRY_BACKOFF_MS */
export const INITIAL_RETRY_BACKOFF_MS = 1000

/** 调试日志开关；为 true 时在 track 入队与 collect 批量上报处 console.log，需改源码启用 */
export const ENABLE_LOG = false
