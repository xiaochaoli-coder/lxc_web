<script setup lang="ts">
import type { PointTaskItem } from '@/pages/point/logic/pointTaskTypes'
import { api_pointTaskList } from '@valulu/api/point'
import SvgIcon from '@/components/SvgIcon'
import { getPointTaskDisplayName, getPointTaskSecondaryDescription, taskProgressSuffix, usePointTaskStrategies } from '@/pages/point/hooks/usePointTaskStrategies'
import { isDailyPointTaskTab, isNovicePointTaskTab } from '@/pages/point/logic/pointTaskGrouping'
import { useAppStore } from '@/stores/app'
import { usePointTaskStore } from '@/stores/pointTask'
import { $t } from '@/utils'

const pointTaskStore = usePointTaskStore()
const appStore = useAppStore()
const { runByTaskKey } = usePointTaskStrategies()

const taskList = ref<PointTaskItem[]>([])
const tasksLoading = ref(true)
const activeTab = ref('daily')

const dailyTasks = computed(() => taskList.value.filter(isDailyPointTaskTab))
const noviceTasks = computed(() => taskList.value.filter(isNovicePointTaskTab))

const showNoviceTab = computed(() => {
  if (tasksLoading.value) return false
  if (!noviceTasks.value.length) return false
  return noviceTasks.value.some(task => task.canComplete)
})

const tabPanels = computed(() => {
  const dailyPanel = {
    value: 'daily',
    label: $t('points.dailyTasks'),
    tasks: dailyTasks.value,
    empty: $t('points.emptyDailyTasks')
  }
  const novicePanel = {
    value: 'novice',
    label: $t('points.noviceTasks'),
    tasks: noviceTasks.value,
    empty: $t('points.emptyNoviceTasks')
  }
  if (tasksLoading.value) return [dailyPanel]
  if (showNoviceTab.value) return [dailyPanel, novicePanel]
  return [dailyPanel]
})

const currentTasks = computed(() => {
  const panel = tabPanels.value.find(item => item.value === activeTab.value)
  return panel?.tasks ?? []
})

const currentEmpty = computed(() => {
  const panel = tabPanels.value.find(item => item.value === activeTab.value)
  return panel?.empty ?? ''
})

async function loadTasks() {
  tasksLoading.value = true
  try {
    const raw = await api_pointTaskList()
    const next = Array.isArray(raw) ? (raw as PointTaskItem[]) : []
    taskList.value = next
    pointTaskStore.setTaskListSnapshot(taskList.value)
  } finally {
    tasksLoading.value = false
  }
}

onMounted(() => {
  void loadTasks()
})

onShow(() => {
  void loadTasks()
})

watch(
  () => pointTaskStore.taskListReloadTick,
  () => {
    void loadTasks()
  }
)

defineExpose({ reload: loadTasks })

function onTaskClick(task: PointTaskItem) {
  if (!task.canComplete) return
  runByTaskKey(task)
}
</script>

<template>
  <view class="task-list">
    <wd-tabs v-model="activeTab" slidable="always">
      <wd-tab
        v-for="panel in tabPanels"
        :key="panel.value"
        :name="panel.value"
        :title="panel.label"
      />
    </wd-tabs>

    <view v-if="tasksLoading" class="task-list__loading">
      <wd-loading />
    </view>
    <view v-else-if="!currentTasks.length" class="task-list__empty text-body-3 color-text-600">
      {{ currentEmpty }}
    </view>
    <view v-else class="task-list__items">
      <view
        v-for="task in currentTasks"
        :key="String(task.id)"
        class="task-list__item"
        :class="!task.canComplete && 'task-list__item--done'"
        @click="onTaskClick(task)"
      >
        <view class="task-list__info">
          <text class="text-body-3b color-text-950">
            {{ getPointTaskDisplayName(task, appStore.locale) }}{{ taskProgressSuffix(task) }}
          </text>
          <text class="mt-8rpx text-caption-1 color-text-600">
            {{ getPointTaskSecondaryDescription(task) }}
          </text>
        </view>
        <view
          v-if="task.canComplete"
          class="task-list__reward task-list__reward--active"
        >
          <text class="text-caption-1b color-text-brand-1">
            +{{ task.rewardPoints }}
          </text>
          <SvgIcon
            icon="PointCoin"
            size="40"
            :color="appStore.semanticColor.icon['brand-1']"
          />
        </view>
        <view v-else class="task-list__reward task-list__reward--done">
          <text class="text-caption-1b color-text-500">
            {{ $t('points.taskCompleted') }}
          </text>
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped lang="less">
.task-list {
  margin: 16rpx 32rpx 32rpx;
  padding: 24rpx 32rpx 32rpx;
  background: var(--v-bg-000);
  box-shadow: 0 2rpx 16rpx rgb(0 0 0 / 4%);

  &__loading,
  &__empty {
    display: flex;
    justify-content: center;
    padding: 48rpx 0;
  }

  &__items {
    display: flex;
    flex-direction: column;
    gap: 24rpx;
    margin-top: 16rpx;
  }

  &__item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 24rpx;
    padding-bottom: 24rpx;
    border-bottom: 1rpx solid var(--v-border-200);

    &:last-child {
      padding-bottom: 0;
      border-bottom: none;
    }

    &--done {
      opacity: 0.6;
    }
  }

  &__info {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }

  &__reward {
    display: flex;
    align-items: center;
    gap: 4rpx;
    flex-shrink: 0;
    padding: 8rpx 16rpx;
    border-radius: 8rpx;

    &--active {
      background: var(--v-bg-brand-1-light);
    }

    &--done {
      background: var(--v-bg-100);
    }
  }
}
</style>
