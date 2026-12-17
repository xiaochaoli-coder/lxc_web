/** 与 api_pointTaskList 单条结构对齐 */
export interface PointTaskItem {
  id: number | string
  taskKey?: string
  taskName: string
  taskType: number
  rewardPoints: number
  dailyLimit?: number
  totalLimit?: number
  staySeconds?: number
  completedCount?: number
  todayCount?: number
  canComplete: boolean
  taskDesc?: string
}
