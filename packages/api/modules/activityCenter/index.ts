import type { ActivityCenterStatus } from './types'
import { alova } from '../../provider'

export type * from './types'

/** 获取活动配置与当前用户进度 */
export function api_activityCenterStatus() {
  return alova.Get<ActivityCenterStatus>('/activity-center/status')
}
