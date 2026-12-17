import type { PointTaskItem } from '@/views/user/points/center/pointTaskTypes'
import { isDailyPointTaskTab } from '@/views/user/points/center/pointTaskGrouping'

/**
 * 侧栏积分快捷层：先未完成（可做）的每日任务，再已完成的，最多 5 条。
 * 与 TodoList 每日任务数据源一致（`pointTaskGrouping.isDailyPointTaskTab`）。
 */
export function buildDailyTasksQuickSlice(tasks: PointTaskItem[], max: number) {
  const daily = tasks.filter(isDailyPointTaskTab)
  const incomplete = daily.filter(t => t.canComplete)
  const done = daily.filter(t => !t.canComplete)
  return [...incomplete, ...done].slice(0, max)
}

/** 每日任务中仍可完成的条数（与快捷层「最多展示 max 条」无关） */
export function countIncompleteDailyTasks(tasks: PointTaskItem[]) {
  return tasks.filter(t => isDailyPointTaskTab(t) && t.canComplete).length
}
