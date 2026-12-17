import type { PointTaskItem } from '@/views/user/points/center/pointTaskTypes'

/** 任务列表拆分 Tab：新手区以接口 `taskKey` 前缀 `NOVICE_` 为准（邀请/充值等不再依赖 taskType===1）。 */
export function isNovicePointTaskTab(task: PointTaskItem): boolean {
  const key = task.taskKey
  if (key?.startsWith('NOVICE_')) return true
  if (key?.startsWith('DAILY_') || key === 'SIGN_DAILY') return false
  return task.taskType === 1
}

/** 任务列表拆分 Tab：每日区以 `DAILY_` 与签到任务为准。 */
export function isDailyPointTaskTab(task: PointTaskItem): boolean {
  const key = task.taskKey
  if (key?.startsWith('DAILY_')) return true
  if (key === 'SIGN_DAILY') return true
  if (key?.startsWith('NOVICE_')) return false
  return task.taskType === 2
}

export function comparePointTaskId(a: PointTaskItem, b: PointTaskItem): number {
  const na = Number(a.id)
  const nb = Number(b.id)
  if (Number.isFinite(na) && Number.isFinite(nb)) return na - nb
  return String(a.id).localeCompare(String(b.id))
}
