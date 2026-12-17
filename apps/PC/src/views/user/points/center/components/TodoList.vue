<script setup lang="ts">
import type { PointTaskItem } from '@/views/user/points/center/pointTaskTypes'
import { api_pointTaskList } from '@valulu/api/point'
import { SkeletonText } from '@/components/Skeleton'
import { NativeSvgIcon, SvgIcon } from '@/components/SvgIcon/index'
import { useAppStore } from '@/stores/app.ts'
import { usePointTaskStore } from '@/stores/pointTask'
import { $t } from '@/utils'
import {
  getPointTaskDisplayName,
  getPointTaskPrimaryActionLabel,
  getPointTaskSecondaryDescription,
  usePointTaskStrategies
} from '@/views/user/points/center/hooks/usePointTaskStrategies'
import { isDailyPointTaskTab, isNovicePointTaskTab } from '@/views/user/points/center/pointTaskGrouping'
import Box from './Box.vue'

const SKELETON_TASK_ROW_COUNT = 5

export type { PointTaskItem }

const taskList = ref<PointTaskItem[]>([])
const tasksLoading = ref(true)
const pointTaskStore = usePointTaskStore()

const dailyTasks = computed(() => taskList.value.filter(isDailyPointTaskTab))
const noviceTasks = computed(() => taskList.value.filter(isNovicePointTaskTab))

async function loadTasks() {
  tasksLoading.value = true
  try {
    const raw = await api_pointTaskList()
    const next = Array.isArray(raw) ? (raw as PointTaskItem[]) : []
    taskList.value = next
    pointTaskStore.setTaskListSnapshot(next)
  } finally {
    tasksLoading.value = false
  }
}

onMounted(() => {
  loadTasks()
})

onActivated(() => {
  loadTasks()
})

watch(
  () => pointTaskStore.taskListReloadTick,
  () => {
    loadTasks()
  }
)

defineExpose({
  reload: loadTasks
})

const { runByTaskKey } = usePointTaskStrategies()

const active = ref('daily')

/** 接口返回后：有新手任务且至少一条仍可完成时才展示新手 Tab（请求中不展示） */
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
  if (showNoviceTab.value) return [novicePanel, dailyPanel]
  return [dailyPanel]
})

watch(
  () => [tasksLoading.value, showNoviceTab.value] as const,
  ([loading, showNovice]) => {
    if (loading) {
      active.value = 'daily'
      return
    }
    active.value = showNovice ? 'novice' : 'daily'
  },
  { immediate: true }
)

const UNLIMITED_MARK = '∞'

function taskProgressSuffix(task: PointTaskItem) {
  const totalL = Number(task.totalLimit) || 0
  const dailyL = Number(task.dailyLimit) || 0
  const completed = Number(task.completedCount) || 0
  if (totalL > 0) {
    if (totalL === 1) return ''
    const done = Math.min(completed, totalL)
    return ` (${done}/${totalL})`
  }
  if (totalL === 0 && dailyL > 0) {
    if (dailyL === 1) return ''
    const today = Math.min(Number(task.todayCount) || 0, dailyL)
    return ` (${today}/${dailyL})`
  }
  if (totalL === 0 && dailyL === 0) {
    return ` (${completed}/${UNLIMITED_MARK})`
  }
  return ''
}

function onPrimaryClick(task: PointTaskItem) {
  if (!task.canComplete) return
  runByTaskKey(task)
}

const PointChangeDialog = defineAsyncComponent(() => import('./PointChangeDialog.vue'))
const pointChangeDialogRef = useTemplateRef<InstanceType<typeof PointChangeDialog>>('pointChangeDialog')

function handleOpenDialog() {
  pointChangeDialogRef.value?.open()
}

const appStore = useAppStore()
</script>

<template>
  <Box>
    <div class="min-h-200px">
      <div v-if="tasksLoading" class="todo-list todo-list--skeleton">
        <div class="todo-list__skeleton-tabbar flex flex-items-center min-h-64px">
          <SkeletonText class="w-96px" font="text-body-1b" />
        </div>
        <div class="extra">
          <SkeletonText class="w-88px" font="text-body-3b" />
        </div>
        <ul class="todo-list__ul">
          <li
            v-for="rowIndex in SKELETON_TASK_ROW_COUNT"
            :key="rowIndex"
            class="todo-list__row"
            :class="{ 'todo-list__row--last': rowIndex === SKELETON_TASK_ROW_COUNT }"
          >
            <div class="todo-list__row-main">
              <div class="flex flex-items-center gap-8px">
                <SkeletonText class="min-w-0 max-w-220px flex-1" font="text-body-2b" />
                <SkeletonText class="w-56px shrink-0" font="text-caption-1b" />
              </div>
              <div class="mt-8px max-w-[70%]">
                <SkeletonText font="text-caption-1" />
              </div>
            </div>
            <SkeletonText class="todo-list__action w-64px shrink-0" font="text-body-3" />
          </li>
        </ul>
      </div>
      <div v-else class="todo-list">
        <t-tabs v-model="active" class="todo-list__tabs" size="large">
          <t-tab-panel
            v-for="panel in tabPanels"
            :key="panel.value"
            :value="panel.value"
          >
            <template #label>
              <span class="text-body-1b color-text-950">{{ panel.label }}</span>
            </template>
            <ul class="todo-list__ul">
              <li
                v-for="(task, index) in panel.tasks"
                :key="task.id"
                class="todo-list__row"
                :class="{ 'todo-list__row--last': index === panel.tasks.length - 1 }"
              >
                <div class="todo-list__row-main">
                  <div class="flex flex-items-center gap-8px">
                    <span class="text-body-2b color-text-950">
                      {{ getPointTaskDisplayName(task, appStore.locale) }}{{ taskProgressSuffix(task) }}
                    </span>
                    <div
                      class="mark"
                      :class="!task.canComplete && 'mark--done'"
                    >
                      <div class="dot">
                        <SvgIcon
                          class="todo-list__points-ico"
                          icon="StarSFill"
                          :size="12"
                          :color="appStore.semanticColor.icon['static-0']"
                        />
                      </div>
                      <span class="text-caption-1b color-text-static-0">+{{ task.rewardPoints }}</span>
                    </div>
                  </div>
                  <p class="mt-8px text-caption-1 color-text-500">
                    {{ getPointTaskSecondaryDescription(task) }}
                  </p>
                </div>
                <t-button
                  v-if="task.canComplete"
                  class="todo-list__action"
                  size="small"
                  theme="primary"
                  @click="onPrimaryClick(task)"
                >
                  {{ getPointTaskPrimaryActionLabel(task, appStore.locale) }}
                </t-button>
                <t-button
                  v-else
                  class="todo-list__action"
                  size="small"
                  theme="default"
                  disabled
                >
                  {{ $t('points.taskCompleted') }}
                </t-button>
              </li>
              <li v-if="!panel.tasks.length" class="todo-list__empty">
                {{ panel.empty }}
              </li>
            </ul>
          </t-tab-panel>
        </t-tabs>
        <div class="extra">
          <t-link theme="primary" hover="color" @click="handleOpenDialog">
            <div class="flex flex-items-center gap-4px">
              <div>{{ $t('points.flowDetailLink') }}</div>
              <NativeSvgIcon icon="TaillessLineArrowRight1" size="16" />
            </div>
          </t-link>
        </div>
      </div>
      <PointChangeDialog ref="pointChangeDialog" />
    </div>
  </Box>
</template>

<style scoped lang="less">
@import '../../../../../../node_modules/@valulu/style/mixins.less';

.todo-list {
  position: relative;

  .extra {
    position: absolute;
    display: flex;
    align-items: center;
    gap: 16px;
    height: 64px;
    top: 0;
    right: 0;
    z-index: 1;
  }

  &__ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  &__row {
    display: flex;
    flex-wrap: nowrap;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    min-height: 64px;
    padding: 16px 0;
    box-sizing: border-box;
    border-bottom: 1px solid var(--v-border-200);

    &--last {
      border-bottom: none;
    }
  }

  &__row-main {
    min-width: 0;
    flex: 1;
  }

  .mark {
    height: 16px;
    border-radius: 8px;
    position: relative;
    padding-left: 24px;
    padding-right: 8px;
    background-color: var(--v-bg-brand-1);
    display: flex;
    align-items: center;

    .dot {
      position: absolute;
      left: 0;
      width: 20px;
      height: 20px;
      border-radius: 50%;
      background-color: var(--v-bg-brand-1);
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 4px 0 8px var(--td-table-shadow-color);
    }

    &.mark--done {
      background-color: var(--v-state-success-500);

      .dot {
        background-color: var(--v-state-success-500);
      }
    }
  }

  &__action {
    flex-shrink: 0;
  }

  &__empty {
    .text-body-3();
    color: var(--v-text-500);
    padding: 20px 0 8px;
  }
}
</style>
