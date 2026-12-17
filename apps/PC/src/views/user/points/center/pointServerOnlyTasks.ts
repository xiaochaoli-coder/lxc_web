/**
 * 仅从任务中心**跳转**；完成进度由服务端触发，不参与客户端 stay/start、前台计时，也不在此处调 `complete`。
 */
export const POINT_TASK_KEYS_SERVER_TRIGGERED_ONLY = new Set<string>([
  'DAILY_COMMENT',
  'DAILY_SUBSCRIBE_VIP_MONTH',
  'DAILY_SUBSCRIBE_VIP_QUARTER',
  'DAILY_SUBSCRIBE_VIP_YEAR',
  'DAILY_SUBSCRIBE_SVIP_MONTH',
  'DAILY_SUBSCRIBE_SVIP_QUARTER',
  'DAILY_SUBSCRIBE_SVIP_YEAR'
])

export function isPointTaskServerTriggeredOnly(taskKey?: string): boolean {
  if (!taskKey) return false
  return POINT_TASK_KEYS_SERVER_TRIGGERED_ONLY.has(taskKey)
}
