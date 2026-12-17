/** 与 api_pointTaskList 单条结构对齐（见 todoMockList / 123.json 样例；id 可能为数字或字符串） */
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
