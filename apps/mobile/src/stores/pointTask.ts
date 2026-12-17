import type { PointTaskItem } from '@/pages/point/logic/pointTaskTypes'
import { defineStore } from 'pinia'
import { shouldSetPointStayPendingForTask } from '@/pages/point/logic/pointStayEligibility'
import { store } from '@/plugins/pinia'

const STORAGE_KEY = 'valulu_point_stay_pending'
const MAX_AGE_MS = 60 * 60 * 1000

export interface PointStayPendingPayload {
  taskKey: string
  createdAt: number
}

function readPending(): PointStayPendingPayload | null {
  try {
    const raw = uni.getStorageSync(STORAGE_KEY)
    if (!raw) return null
    const parsed = typeof raw === 'string' ? JSON.parse(raw) as PointStayPendingPayload : raw as PointStayPendingPayload
    if (typeof parsed?.taskKey !== 'string' || typeof parsed?.createdAt !== 'number') return null
    if (Date.now() - parsed.createdAt > MAX_AGE_MS) return null
    return parsed
  } catch {
    return null
  }
}

export const usePointTaskStore = defineStore('pointTask', () => {
  const taskListReloadTick = ref(0)
  const afterPointSignSuccessTick = ref(0)
  const taskListSnapshot = ref<PointTaskItem[]>([])

  function setTaskListSnapshot(tasks: PointTaskItem[]) {
    taskListSnapshot.value = tasks
  }

  function invalidateTaskListSnapshot() {
    taskListSnapshot.value = []
  }

  function bumpTaskListReload() {
    taskListReloadTick.value++
    invalidateTaskListSnapshot()
  }

  function bumpAfterPointSignSuccess() {
    afterPointSignSuccessTick.value++
    invalidateTaskListSnapshot()
  }

  function peekPendingStay(): PointStayPendingPayload | null {
    const parsed = readPending()
    if (!parsed) {
      clearPendingStay()
      return null
    }
    return parsed
  }

  function setPendingStay(taskKey: string) {
    const data: PointStayPendingPayload = { taskKey, createdAt: Date.now() }
    uni.setStorageSync(STORAGE_KEY, JSON.stringify(data))
  }

  function clearPendingStay() {
    try {
      uni.removeStorageSync(STORAGE_KEY)
    } catch {
      // ignore
    }
  }

  function preparePendingBeforeTaskNavigation(task: PointTaskItem) {
    if (shouldSetPointStayPendingForTask(task) && task.taskKey) {
      setPendingStay(task.taskKey)
    } else {
      clearPendingStay()
    }
  }

  return {
    taskListReloadTick,
    afterPointSignSuccessTick,
    taskListSnapshot,
    setTaskListSnapshot,
    bumpTaskListReload,
    bumpAfterPointSignSuccess,
    peekPendingStay,
    setPendingStay,
    clearPendingStay,
    preparePendingBeforeTaskNavigation
  }
})

export function usePointTaskStoreHook() {
  return usePointTaskStore(store)
}
