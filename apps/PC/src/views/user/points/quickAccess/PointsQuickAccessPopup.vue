<script setup lang="ts">
import type { PointTaskItem } from '@/views/user/points/center/pointTaskTypes'
import { api_pointSignCalendar, api_pointSignDo, api_pointTaskList } from '@valulu/api/point'
import { MessagePlugin } from 'tdesign-vue-next'
import { SkeletonText } from '@/components/Skeleton'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'
import { usePointTaskStore } from '@/stores/pointTask'
import { useUserStore } from '@/stores/user'
import { $t } from '@/utils'
import {
  getPointTaskDisplayName,
  getPointTaskPrimaryActionLabel,
  getPointTaskSecondaryDescription,
  usePointTaskStrategies
} from '@/views/user/points/center/hooks/usePointTaskStrategies'
import { buildDailyTasksQuickSlice } from '@/views/user/points/center/pointQuickTasks'
import { getBaseSignPoints, parseSignedDatesFromApi, projectedPointsForDate } from '@/views/user/points/center/signProjection'
import { addDaysYmd, formatYyyyMm, pad2 } from '@/views/user/points/center/utils'
import PointsTierProgress from './PointsTierProgress.vue'

const PANEL_WIDTH = 560
const PANEL_HEIGHT = 464
const DAILY_TASK_COUNT = 6

const visible = ref(false)
const calendarLoading = ref(false)
const tasksLoading = ref(false)
const signing = ref(false)
const taskList = ref<PointTaskItem[]>([])
const signCalendarData = ref<any | null>(null)

const appStore = useAppStore()
const userStore = useUserStore()
const pointTaskStore = usePointTaskStore()
const router = useRouter()
const { runByTaskKey } = usePointTaskStrategies()

const todayYmd = computed(() => {
  const date = new Date()
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`
})
const tomorrowYmd = computed(() => addDaysYmd(todayYmd.value, 1))
const displayMonth = computed(() => signCalendarData.value?.month ?? formatYyyyMm(new Date().getFullYear(), new Date().getMonth()))
const todaySigned = computed(() => signCalendarData.value?.todaySigned === true)
const baseSignPoints = computed(() => getBaseSignPoints(signCalendarData.value))
const signedPointsByDate = computed(() => parseSignedDatesFromApi(signCalendarData.value?.signedDates, baseSignPoints.value))
const signedSet = computed(() => new Set(signedPointsByDate.value.keys()))
const tiers = computed(() => Array.isArray(signCalendarData.value?.tiers) ? signCalendarData.value.tiers : [])
const continuousTiers = computed(() => tiers.value.filter((tier: any) => tier.tierType === 1).sort((a: any, b: any) => a.requiredDays - b.requiredDays))
const projectedToday = computed(() => projectedPointsForDate({
  calendarData: signCalendarData.value,
  displayMonthYm: displayMonth.value,
  todayYmd: todayYmd.value,
  todaySigned: todaySigned.value,
  greedyPoints: true,
  signedPointsByDate: signedPointsByDate.value,
  signedSet: signedSet.value,
  historicPastSignedBreakdownMap: new Map(),
  tiers: tiers.value,
  base: baseSignPoints.value,
  targetDate: todaySigned.value ? tomorrowYmd.value : todayYmd.value
}))
const topTasks = computed(() => buildDailyTasksQuickSlice(taskList.value, DAILY_TASK_COUNT))

async function loadData() {
  if (!userStore.isLogin)
    return
  calendarLoading.value = true
  tasksLoading.value = true
  const date = new Date()
  const month = formatYyyyMm(date.getFullYear(), date.getMonth())
  try {
    const [calendar, tasks] = await Promise.all([
      api_pointSignCalendar({ month }),
      api_pointTaskList()
    ])
    signCalendarData.value = calendar ?? null
    taskList.value = Array.isArray(tasks) ? tasks as PointTaskItem[] : []
    pointTaskStore.setTaskListSnapshot(taskList.value)
  } finally {
    calendarLoading.value = false
    tasksLoading.value = false
  }
}

async function signToday() {
  if (signing.value || todaySigned.value)
    return
  signing.value = true
  try {
    await api_pointSignDo()
    MessagePlugin.success($t('points.signSuccess')).then()
    pointTaskStore.bumpAfterPointSignSuccess()
    await loadData()
  } finally {
    signing.value = false
  }
}

function viewMore() {
  visible.value = false
  router.push({ path: '/user/points' })
}

function runTask(task: PointTaskItem) {
  if (!task.canComplete)
    return
  runByTaskKey(task)
}

function open() {
  if (!userStore.isLogin)
    return
  visible.value = true
  void loadData()
}

function close() {
  visible.value = false
}

defineExpose({ open })
</script>

<template>
  <slot />
  <teleport to="body">
    <div v-if="visible" class="points-quick-access-shell">
      <div class="points-quick-access">
        <header class="points-quick-access__header">
          <div class="points-quick-access__header-main">
            <h2>{{ $t('points.pointQuickTitle') }}</h2>
            <p>{{ $t('points.pointQuickSubtitle') }}</p>
          </div>
          <span
            class="points-quick-access__close"
            :aria-label="$t('common.close')"
            role="button"
            tabindex="0"
            @click="close"
            @keydown.enter="close"
            @keydown.space.prevent="close"
          >
            <SvgIcon
              icon="Delete1"
              size="24"
              :color="appStore.semanticColor.icon['950']"
            />
          </span>
        </header>
        <div class="points-quick-access__body">
          <section class="points-quick-access__sign">
            <template v-if="calendarLoading">
              <SkeletonText class="w-full" font="text-body-1b" />
              <SkeletonText class="w-120px" font="text-headline-4" />
              <SkeletonText class="w-full" font="text-caption-2" />
            </template>
            <template v-else>
              <h3>{{ todaySigned ? $t('points.pointQuickTomorrowSign') : $t('points.pointQuickDailySign') }}</h3>
              <div class="points-quick-access__points">
                {{ $t('points.pointQuickPlusPoints', { n: projectedToday }) }}
              </div>
              <t-button
                v-if="!todaySigned"
                theme="primary"
                size="small"
                :loading="signing"
                @click="signToday"
              >
                {{ $t('points.signButtonDo') }}
              </t-button>
              <PointsTierProgress
                v-if="continuousTiers.length"
                :current="signCalendarData?.continuousDays ?? 0"
                :tiers="continuousTiers"
              />
            </template>
          </section>
          <section class="points-quick-access__tasks">
            <header>
              <h3>{{ $t('points.pointQuickDailyTasksTitle') }}</h3>
              <t-link theme="primary" hover="color" @click="viewMore">
                {{ $t('points.pointQuickMoreDailyTasks') }}
              </t-link>
            </header>
            <ul v-if="tasksLoading" class="points-quick-access__list">
              <li v-for="row in DAILY_TASK_COUNT" :key="row">
                <SkeletonText class="w-full" font="text-caption-1b" />
              </li>
            </ul>
            <ul v-else class="points-quick-access__list">
              <li v-for="task in topTasks" :key="task.id" class="points-quick-access__task">
                <div class="points-quick-access__task-main">
                  <strong>{{ getPointTaskDisplayName(task, appStore.locale) }}</strong>
                  <span>{{ getPointTaskSecondaryDescription(task) }}</span>
                </div>
                <div class="points-quick-access__task-action">
                  <span>{{ $t('points.pointQuickPlusPoints', { n: task.rewardPoints }) }}</span>
                  <t-button v-if="task.canComplete" theme="primary" size="small" @click="runTask(task)">
                    {{ getPointTaskPrimaryActionLabel(task, appStore.locale) }}
                  </t-button>
                </div>
              </li>
              <li v-if="!topTasks.length" class="points-quick-access__empty">
                {{ $t('points.emptyDailyTasks') }}
              </li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  </teleport>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

.points-quick-access {
  width: 560px;
  height: 464px;
  background: var(--v-bg-dialog-000);
  border: 1px solid var(--v-border-200);
  display: flex;
  flex-direction: column;
}

.points-quick-access-shell {
  position: fixed;
  right: 96px;
  top: 50%;
  z-index: 5500;
  transform: translateY(-50%);
  box-shadow: var(--td-shadow-2);
}

.points-quick-access__header {
  height: 72px;
  box-sizing: border-box;
  padding: 16px;
  border-bottom: 1px solid var(--v-border-200);
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;

  .points-quick-access__header-main {
    min-width: 0;
  }

  h2,
  p {
    margin: 0;
  }

  h2 {
    color: var(--v-text-950);
    .text-body-3b();
  }

  p {
    margin-top: 4px;
    color: var(--v-text-500);
    .text-caption-1();
  }
}

.points-quick-access__close {
  width: 32px;
  height: 32px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;

  &:hover {
    background: var(--v-bg-100);
  }
}

.points-quick-access__body {
  min-height: 0;
  flex: 1;
  display: grid;
  grid-template-columns: 1fr 1fr;
}

.points-quick-access__sign {
  min-width: 0;
  padding: 24px 16px 16px;
  border-right: 1px solid var(--v-border-200);
  display: flex;
  flex-direction: column;
  gap: 16px;

  h3 {
    margin: 0;
    color: var(--v-text-950);
    .text-body-1b();
  }
}

.points-quick-access__points {
  color: var(--v-text-brand-1);
  .text-headline-4();
}

.points-quick-access__tasks {
  min-width: 0;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  overflow: hidden;

  > header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;

    h3 {
      margin: 0;
      color: var(--v-text-950);
      .text-body-3b();
    }
  }
}

.points-quick-access__list {
  min-height: 0;
  flex: 1;
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 16px;
  overflow: hidden;
}

.points-quick-access__task {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.points-quick-access__task-main {
  min-width: 0;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;

  strong,
  span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  strong {
    color: var(--v-text-950);
    .text-caption-1b();
  }

  span {
    color: var(--v-text-500);
    .text-caption-2();
  }
}

.points-quick-access__task-action {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--v-text-500);
  .text-caption-2();
}

.points-quick-access__empty {
  color: var(--v-text-500);
  .text-caption-2();
}
</style>
