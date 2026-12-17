import type { AppBannerVo } from './types'
import { alova } from '../../provider'

/** GET `/app/banner/list` 查询 App 轮播图（已开启，最多 20 条） */
export function api_appBannerList() {
  return alova.Get<AppBannerVo[]>('/app/banner/list')
}

export type * from './types'
export { AppBannerJumpType } from './types'
