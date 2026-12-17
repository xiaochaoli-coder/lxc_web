import type { PointTaskItem } from './pointTaskTypes'

export function isNovicePointTaskTab(task: PointTaskItem): boolean {
  const key = task.taskKey
  if (key?.startsWith('NOVICE_')) return true
  if (key?.startsWith('DAILY_') || key === 'SIGN_DAILY') return false
  return task.taskType === 1
}

export function isDailyPointTaskTab(task: PointTaskItem): boolean {
  const key = task.taskKey
  if (key?.startsWith('DAILY_')) return true
  if (key === 'SIGN_DAILY') return true
  if (key?.startsWith('NOVICE_')) return false
  return task.taskType === 2
}

export function comparePointTaskId(a: PointTaskItem, b: PointTaskItem): number {
  const idA = Number(a.id)
  const idB = Number(b.id)
  if (Number.isFinite(idA) && Number.isFinite(idB)) return idA - idB
  return String(a.id).localeCompare(String(b.id))
}
