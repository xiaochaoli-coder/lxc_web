import type { LocaleType } from '@valulu/enums'
import type { PointTaskItem } from '@/views/user/points/center/pointTaskTypes'

/** 与 `packages/alertTemplate/types` 中 `title` 一致：四语言全量写死，避免依赖接口 taskName 展示 */
export type PointTaskNameByLocale = {
  [key in LocaleType]: string
}

export type PointTaskStrategyRun = (task: PointTaskItem) => void | Promise<void>

export interface PointTaskStrategy {
  taskName: PointTaskNameByLocale
  run: PointTaskStrategyRun
}
