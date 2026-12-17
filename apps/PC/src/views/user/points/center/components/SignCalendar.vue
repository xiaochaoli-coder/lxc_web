<script setup lang="ts">
import type { ProjectedBreakdown } from '@/views/user/points/center/signProjection'
import { api_pointSignCalendar } from '@valulu/api/point'
import { $t } from '@/utils'
import {
  buildHistoricPastSignedBreakdownMap,
  projectedPointsForDate as computeProjectedPointsForDate,
  parseSignedDatesFromApi,
  projectedPointsBreakdownForDate
} from '@/views/user/points/center/signProjection'
import { compareYmd, formatYyyyMm, pad2 } from '@/views/user/points/center/utils.ts'
import Box from './Box.vue'
import SignTierProgress from './SignTierProgress.vue'

interface Props {
  /** 为 true 时「+X」按贪婪算法（含连续/本月累计预估）；为 false 时仅展示每日基础分，且不展示 hover 加分明细 */
  greedyPoints?: boolean
  /** 为 true 时渲染日历顶部的上月/下月切换与月份展示 */
  showMonthSwitcher?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  greedyPoints: true,
  showMonthSwitcher: false
})

const emit = defineEmits<{
  todaySignedChange: [value: boolean | undefined]
  signClick: []
}>()

const now = new Date()
const displayMonth = ref(formatYyyyMm(now.getFullYear(), now.getMonth()))
const calendarData = ref<any>(null)
const calendarLoading = ref(false)

function parseYyyyMm(ym: string) {
  const [y, m] = ym.split('-').map(Number)
  return { year: y, month: m }
}

const basePointsDisplay = computed(() => {
  const n = Number(calendarData.value?.baseSignPoints)
  return Number.isFinite(n) ? n : 0
})

const tiersList = computed(() => {
  const list = calendarData.value?.tiers
  return Array.isArray(list) ? list : []
})

const continuousTiers = computed(() =>
  tiersList.value.filter((t: any) => t.tierType === 1).sort((a: any, b: any) => a.requiredDays - b.requiredDays)
)

const cumulativeTiers = computed(() =>
  tiersList.value.filter((t: any) => t.tierType === 2).sort((a: any, b: any) => a.requiredDays - b.requiredDays)
)

const hasSignSideRewards = computed(
  () => continuousTiers.value.length > 0 || cumulativeTiers.value.length > 0
)

const signedPointsByDate = computed(() =>
  parseSignedDatesFromApi(calendarData.value?.signedDates, basePointsDisplay.value)
)

const signedSet = computed(() => new Set<string>(signedPointsByDate.value.keys()))

interface SignCalendarGridCell {
  day: number
  dateStr: string
  /** 补位：上月末 / 下月初，样式弱化 */
  isOtherMonth?: boolean
}

const calendarGrid = computed(() => {
  const ym = displayMonth.value || calendarData.value?.month
  if (!ym) return { cells: [] as SignCalendarGridCell[] }

  const { year, month } = parseYyyyMm(ym)
  const first = new Date(year, month - 1, 1)
  const lastDay = new Date(year, month, 0).getDate()
  const mondayOffset = (first.getDay() + 6) % 7

  let prevYear = year
  let prevMonthNum = month - 1
  if (prevMonthNum < 1) {
    prevMonthNum = 12
    prevYear -= 1
  }
  const prevLastDay = new Date(year, month - 1, 0).getDate()
  const startPrevDay = prevLastDay - mondayOffset + 1

  const cells: SignCalendarGridCell[] = []
  for (let i = 0; i < mondayOffset; i++) {
    const d = startPrevDay + i
    cells.push({
      day: d,
      dateStr: `${prevYear}-${pad2(prevMonthNum)}-${pad2(d)}`,
      isOtherMonth: true
    })
  }

  for (let d = 1; d <= lastDay; d++) {
    cells.push({
      day: d,
      dateStr: `${year}-${pad2(month)}-${pad2(d)}`,
      isOtherMonth: false
    })
  }

  let nextYear = year
  let nextMonthNum = month + 1
  if (nextMonthNum > 12) {
    nextMonthNum = 1
    nextYear += 1
  }
  let trailDay = 1
  while (cells.length % 7 !== 0) {
    cells.push({
      day: trailDay,
      dateStr: `${nextYear}-${pad2(nextMonthNum)}-${pad2(trailDay)}`,
      isOtherMonth: true
    })
    trailDay += 1
  }
  return { cells }
})

const CALENDAR_COLUMNS = 7

/** 固定 7 列 × 多行，避免依赖 flex-wrap 导致错行 */
const calendarRows = computed(() => {
  const { cells } = calendarGrid.value
  const rows: SignCalendarGridCell[][] = []
  for (let i = 0; i < cells.length; i += CALENDAR_COLUMNS) {
    rows.push(cells.slice(i, i + CALENDAR_COLUMNS))
  }
  return rows
})

const displayMonthTitle = computed(() => {
  const ym = displayMonth.value || calendarData.value?.month
  if (!ym) return ''
  const { year, month } = parseYyyyMm(ym)
  return $t('points.calendarYearMonth', { year, month: pad2(month) })
})

const nextContinuousMilestoneHint = computed(() => {
  const current = calendarData.value?.continuousDays ?? 0
  const tiers = continuousTiers.value
  const next = tiers.find((t: { requiredDays: number }) => current < Number(t.requiredDays))
  if (!next) return $t('points.milestoneKeepGoing')
  const need = Number(next.requiredDays) - current
  if (need <= 0) return $t('points.milestoneKeepGoing')
  if (need === 1) return $t('points.milestoneOneMoreDay')
  return $t('points.milestoneMoreDays', { n: need })
})

const todayYmdLocal = computed(() => {
  const d = new Date()
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
})

/** 本月内按 signedDates 顺序推算：早于今日的已签日，当天获得的积分拆分（连续仅依据本月内日历衔接） */
const historicPastSignedBreakdownMap = computed(() => {
  const data = calendarData.value
  if (!data) return new Map<string, ProjectedBreakdown>()

  return buildHistoricPastSignedBreakdownMap({
    greedyPoints: props.greedyPoints,
    calendarData: data,
    displayMonthYm: displayMonth.value,
    signedSet: signedSet.value,
    tiers: tiersList.value,
    baseVal: basePointsDisplay.value,
    todayYmd: todayYmdLocal.value
  })
})

function projectionArgs(): {
  calendarData: any
  displayMonthYm: string
  todayYmd: string
  todaySigned: boolean
  greedyPoints: boolean
  signedPointsByDate: Map<string, number>
  signedSet: Set<string>
  historicPastSignedBreakdownMap: Map<string, ProjectedBreakdown>
  tiers: any[]
  base: number
} {
  return {
    calendarData: calendarData.value,
    displayMonthYm: displayMonth.value,
    todayYmd: todayYmdLocal.value,
    todaySigned: isTodaySigned(),
    greedyPoints: props.greedyPoints,
    signedPointsByDate: signedPointsByDate.value,
    signedSet: signedSet.value,
    historicPastSignedBreakdownMap: historicPastSignedBreakdownMap.value,
    tiers: tiersList.value,
    base: basePointsDisplay.value
  }
}

/** 从今日起连续签到至 targetDate 当天，该日最多可获得积分（基础 + 当日新解锁的阶梯） */
function projectedPointsForDate(targetDate: string | null): number {
  return computeProjectedPointsForDate({
    ...projectionArgs(),
    targetDate
  })
}

function projectedPointsBreakdown(targetDate: string | null): ProjectedBreakdown {
  return projectedPointsBreakdownForDate({
    ...projectionArgs(),
    targetDate
  })
}

function pointsTooltipLines(targetDate: string | null): Array<{ key: string, text: string }> {
  if (!targetDate || !calendarData.value) return []

  if (isSignedCalendarDay(targetDate) && signedPointsByDate.value.has(targetDate)) {
    const p = signedPointsByDate.value.get(targetDate) ?? 0
    return [{ key: 'actual', text: $t('points.tooltipActual', { p }) }]
  }

  if (!props.greedyPoints) {
    return [{ key: 'base', text: $t('points.tooltipBase', { base: basePointsDisplay.value }) }]
  }

  const { base, continuous, cumulative } = projectedPointsBreakdown(targetDate)
  const lines: Array<{ key: string, text: string }> = [
    { key: 'base', text: $t('points.tooltipBase', { base }) }
  ]
  if (cumulative > 0) lines.push({ key: 'cumulative', text: $t('points.tooltipCumulative', { n: cumulative }) })
  if (continuous > 0) lines.push({ key: 'continuous', text: $t('points.tooltipContinuous', { n: continuous }) })
  return lines
}

function isTodayCell(dateStr: string | null) {
  if (!dateStr) return false
  return dateStr === todayYmdLocal.value
}

function isTodaySigned() {
  return calendarData.value?.todaySigned === true
}

/** 今日且接口判定尚未签到（用于 hover 展示「签到 +X」） */
function isTodayUnsignedCell(dateStr: string | null) {
  if (!dateStr || !calendarData.value) return false
  return isTodayCell(dateStr) && !isTodaySigned()
}

/** 今日且已签：底纹 + 小字「已签到」 */
function isTodaySignedCell(dateStr: string | null) {
  if (!dateStr || !calendarData.value) return false
  return isTodayCell(dateStr) && isTodaySigned()
}

function isPastCell(dateStr: string | null) {
  if (!dateStr) return false
  return compareYmd(dateStr, todayYmdLocal.value) < 0
}

function isSignedCalendarDay(dateStr: string | null) {
  if (!dateStr) return false
  return signedSet.value.has(dateStr)
}

function isPastUnsignedCell(dateStr: string | null) {
  return isPastCell(dateStr) && !isSignedCalendarDay(dateStr)
}

function emitTodaySigned() {
  const v = calendarData.value?.todaySigned
  emit('todaySignedChange', typeof v === 'boolean' ? v : undefined)
}

async function fetchCalendar() {
  const month = displayMonth.value
  if (!month) return

  calendarLoading.value = true
  try {
    const data = await api_pointSignCalendar({ month })
    calendarData.value = data
    if (data?.month && data.month !== displayMonth.value) {
      displayMonth.value = data.month
    }
    emitTodaySigned()
  } finally {
    calendarLoading.value = false
  }
}

async function reload() {
  await fetchCalendar()
}

function prevMonth() {
  const { year, month } = parseYyyyMm(displayMonth.value)
  const d = new Date(year, month - 2, 1)
  displayMonth.value = formatYyyyMm(d.getFullYear(), d.getMonth())
  fetchCalendar()
}

function nextMonth() {
  const { year, month } = parseYyyyMm(displayMonth.value)
  const d = new Date(year, month, 1)
  displayMonth.value = formatYyyyMm(d.getFullYear(), d.getMonth())
  fetchCalendar()
}

const weekLabels = computed(() => [
  $t('points.weekdayMon'),
  $t('points.weekdayTue'),
  $t('points.weekdayWed'),
  $t('points.weekdayThu'),
  $t('points.weekdayFri'),
  $t('points.weekdaySat'),
  $t('points.weekdaySun')
])

const signButtonDisabled = computed(() => {
  if (calendarLoading.value || !calendarData.value) return true
  return isTodaySigned()
})

const signButtonLabel = computed(() =>
  isTodaySigned() ? $t('points.signButtonTodayDone') : $t('points.signButtonDo')
)

function onSignClick() {
  if (signButtonDisabled.value) return
  emit('signClick')
}

/** 今日格点击签到：与「立即签到」按钮同一套禁用/loading 判断 */
function onTodayCellClick(dateStr: string | null) {
  if (!isTodayUnsignedCell(dateStr)) return
  onSignClick()
}

function onTodayCellKeydown(dateStr: string | null, event: KeyboardEvent) {
  if (!isTodayUnsignedCell(dateStr)) return
  if (event.key !== 'Enter' && event.key !== ' ') return
  event.preventDefault()
  onSignClick()
}

function todayCellTabIndex(dateStr: string | null) {
  return isTodayUnsignedCell(dateStr) ? 0 : -1
}

onMounted(() => {
  fetchCalendar()
})

defineExpose({
  reload
})
</script>

<template>
  <div class="sign-calendar-card">
    <t-loading v-if="calendarLoading && !calendarData" :loading="true" class="sign-calendar-loading" />
    <template v-else-if="calendarData">
      <div
        class="sign-calendar-layout"
        :class="!hasSignSideRewards && 'sign-calendar-layout--no-side'"
      >
        <Box class="sign-calendar-box sign-calendar-box--main">
          <div class="sign-calendar-main">
            <div class="sign-calendar-hero">
              <div class="sign-calendar-hero-text">
                <i18n-t
                  keypath="points.continuousSignDays"
                  tag="p"
                  class="text-body-1b color-text-950"
                >
                  <template #n>
                    <span class="color-text-brand-1">{{ calendarData.continuousDays ?? 0 }}</span>
                  </template>
                </i18n-t>
                <p class="mt-8px text-body-3 color-text-600">
                  {{ nextContinuousMilestoneHint }}
                </p>
              </div>
              <t-button
                class="sign-calendar-hero-btn"
                theme="primary"
                size="medium"
                :disabled="signButtonDisabled"
                :loading="calendarLoading"
                @click="onSignClick"
              >
                {{ signButtonLabel }}
              </t-button>
            </div>

            <div v-if="showMonthSwitcher" class="sign-calendar-toolbar">
              <t-button theme="default" variant="outline" size="small" @click="prevMonth">
                {{ $t('points.prevMonth') }}
              </t-button>
              <span class="sign-calendar-month">{{ displayMonth }}</span>
              <t-button theme="default" variant="outline" size="small" @click="nextMonth">
                {{ $t('points.nextMonth') }}
              </t-button>
            </div>

            <div class="mt-16px px-16px py-8px text-body-2b color-text-950">
              {{ displayMonthTitle }}
            </div>

            <div class="p-8px">
              <div class="sign-calendar-weekdays">
                <span v-for="w in weekLabels" :key="w" class="sign-calendar-weekday">{{ w }}</span>
              </div>

              <div class="sign-calendar-grid" :class="{ 'sign-calendar-grid--loading': calendarLoading }">
                <div
                  v-for="(row, rowIndex) in calendarRows"
                  :key="rowIndex"
                  class="sign-calendar-row"
                >
                  <div
                    v-for="cell in row"
                    :key="cell.dateStr"
                    class="sign-calendar-cell"
                    :class="{
                      'sign-calendar-cell--other-month': cell.isOtherMonth,
                      'sign-calendar-cell--signed': !cell.isOtherMonth && signedSet.has(cell.dateStr),
                      'sign-calendar-cell--past-unsigned': !cell.isOtherMonth && isPastUnsignedCell(cell.dateStr),
                      'sign-calendar-cell--signed-past': !cell.isOtherMonth && isPastCell(cell.dateStr) && isSignedCalendarDay(cell.dateStr),
                    }"
                  >
                    <div
                      v-if="cell.isOtherMonth && isPastUnsignedCell(cell.dateStr)"
                      class="sign-calendar-cell-body sign-calendar-cell-body--other-month"
                    >
                      <span class="sign-calendar-daynum">{{ cell.day }}</span>
                      <span class="sign-calendar-past-unsigned sign-calendar-past-unsigned--faint">{{ $t('points.unsigned') }}</span>
                    </div>

                    <div
                      v-else-if="cell.isOtherMonth"
                      class="sign-calendar-cell-body sign-calendar-cell-body--other-month"
                    >
                      <span class="sign-calendar-daynum">{{ cell.day }}</span>
                      <span class="sign-calendar-points sign-calendar-points--faint">
                        {{ $t('points.pointsWithUnit', { n: projectedPointsForDate(cell.dateStr) }) }}
                      </span>
                    </div>

                    <div
                      v-else-if="isPastUnsignedCell(cell.dateStr)"
                      class="sign-calendar-cell-body sign-calendar-cell-body--past-unsigned"
                    >
                      <span class="sign-calendar-daynum">{{ cell.day }}</span>
                      <span class="sign-calendar-past-unsigned">{{ $t('points.unsigned') }}</span>
                    </div>

                    <t-tooltip
                      v-else
                      class="sign-calendar-cell-tooltip"
                      placement="top"
                      :show-arrow="true"
                      :disabled="!greedyPoints"
                      overlay-inner-class-name="sign-calendar-points-tooltip-inner"
                    >
                      <template #content>
                        <div v-for="line in pointsTooltipLines(cell.dateStr)" :key="line.key">
                          {{ line.text }}
                        </div>
                      </template>
                      <div
                        class="sign-calendar-cell-body"
                        :class="{
                          'sign-calendar-cell-body--today-unsigned': isTodayUnsignedCell(cell.dateStr),
                          'sign-calendar-cell-body--today-signed': isTodaySignedCell(cell.dateStr),
                          'sign-calendar-cell-body--today-sign-busy': isTodayUnsignedCell(cell.dateStr) && signButtonDisabled,
                        }"
                        :role="isTodayUnsignedCell(cell.dateStr) ? 'button' : undefined"
                        :tabindex="todayCellTabIndex(cell.dateStr)"
                        :aria-busy="isTodayUnsignedCell(cell.dateStr) && calendarLoading ? true : undefined"
                        :aria-disabled="isTodayUnsignedCell(cell.dateStr) && signButtonDisabled ? true : undefined"
                        :aria-label="isTodayUnsignedCell(cell.dateStr) ? $t('points.todaySignAria') : undefined"
                        @click="onTodayCellClick(cell.dateStr)"
                        @keydown="onTodayCellKeydown(cell.dateStr, $event)"
                      >
                        <span class="sign-calendar-daynum">{{ cell.day }}</span>
                        <span
                          v-if="isTodayUnsignedCell(cell.dateStr)"
                          class="sign-calendar-points-line sign-calendar-points-line--hover-label"
                        >
                          <span class="sign-calendar-points-line__label sign-calendar-points-line__label--points">
                            {{ $t('points.pointsWithUnit', { n: projectedPointsForDate(cell.dateStr) }) }}
                          </span>
                          <span
                            class="sign-calendar-points-line__label sign-calendar-points-line__label--action"
                            aria-hidden="true"
                          >{{ $t('points.signAction') }}</span>
                        </span>
                        <span
                          v-else-if="isTodaySignedCell(cell.dateStr)"
                          class="sign-calendar-today-signed-label"
                        >{{ $t('points.todaySigned') }}</span>
                        <span
                          v-else
                          class="sign-calendar-points-line"
                        >
                          {{ $t('points.pointsWithUnit', { n: projectedPointsForDate(cell.dateStr) }) }}
                        </span>
                      </div>
                    </t-tooltip>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Box>

        <Box v-if="hasSignSideRewards" class="sign-calendar-box sign-calendar-box--side">
          <aside class="sign-calendar-side">
            <div v-if="continuousTiers.length" class="sign-calendar-side-block">
              <h3 class="text-body-1b color-text-950">
                {{ $t('points.rewardContinuous') }}
              </h3>
              <SignTierProgress
                variant="continuous"
                :current="calendarData.continuousDays ?? 0"
                :tiers="continuousTiers"
              />
            </div>
            <div v-if="cumulativeTiers.length" class="sign-calendar-side-block">
              <h3 class="text-body-1b color-text-950">
                {{ $t('points.rewardMonthly') }}
              </h3>
              <SignTierProgress
                variant="cumulative"
                :current="calendarData.monthDays ?? 0"
                :tiers="cumulativeTiers"
              />
            </div>
          </aside>
        </Box>
      </div>
    </template>
  </div>
</template>

<style scoped lang="less">
@import '../../../../../../node_modules/@valulu/style/mixins.less';

/** 日历与签到奖励侧边栏并排 → 视口宽度 ≤ 此值时单列（仅依据视口，避免主栏变窄误判） */
@points-sign-stack-bp: 1200px;

@sign-calendar-row-gap: 12px;
@sign-calendar-today-min-width: 0;
@sign-calendar-cell-width: 60px;

.sign-calendar-card {
  margin-top: 16px;

  .sign-calendar-loading {
    min-height: 120px;
  }

  .sign-calendar-layout {
    display: grid;
    grid-template-columns: 1fr minmax(280px, 32%);
    gap: 16px;
    align-items: stretch;

    &--no-side {
      grid-template-columns: 1fr;
    }

    @media (max-width: @points-sign-stack-bp) {
      grid-template-columns: 1fr;
    }

    > .sign-calendar-box {
      min-width: 0;
      box-sizing: border-box;
    }

    .sign-calendar-main {
      min-width: 0;

      .sign-calendar-hero {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 16px;
        margin-bottom: 8px;

        &-text {
          min-width: 0;
        }

        &-btn {
          flex-shrink: 0;
        }
      }

      .sign-calendar-toolbar {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 16px;
        margin-bottom: 12px;

        .sign-calendar-month {
          min-width: 96px;
          text-align: center;
          .text-body-3b();
          color: var(--v-text-950);
        }
      }

      .sign-calendar-weekdays {
        display: flex;
        flex-wrap: nowrap;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 12px;

        .sign-calendar-weekday {
          flex: 0 0 @sign-calendar-cell-width;
          width: @sign-calendar-cell-width;
          box-sizing: border-box;
          height: 32px;
          padding: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
          .text-body-3b();
          color: var(--v-text-600);
        }
      }

      .sign-calendar-grid {
        display: flex;
        flex-direction: column;
        gap: @sign-calendar-row-gap;
        box-sizing: border-box;

        &--loading {
          opacity: 0.88;
          pointer-events: none;
        }

        .sign-calendar-row {
          display: flex;
          flex-wrap: nowrap;
          align-items: center;
          justify-content: space-between;
        }
      }
    }

    .sign-calendar-side {
      display: flex;
      flex-direction: column;
      gap: 28px;
      min-width: 0;

      &-block {
        min-width: 0;
      }
    }
  }
}

.sign-calendar-cell-body {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  width: 100%;
  min-height: 40px;
  box-sizing: border-box;
  cursor: default;

  &--other-month {
    cursor: default;
  }

  &--past-unsigned {
    cursor: default;
  }

  &--today-unsigned,
  &--today-signed {
    width: auto;
    max-width: 100%;
    min-width: @sign-calendar-today-min-width;
    height: 40px;
    padding: 4px;
    box-sizing: border-box;
  }

  &--today-unsigned {
    cursor: pointer;
    background: var(--v-bg-brand-1);
  }

  &--today-signed {
    cursor: default;
    background: var(--v-alpha-primary);
  }

  &--today-sign-busy {
    pointer-events: none;
    cursor: wait;
    opacity: 0.72;
  }
}

.sign-calendar-cell {
  flex: 0 0 @sign-calendar-cell-width;
  width: @sign-calendar-cell-width;
  box-sizing: border-box;
  min-height: 40px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
  background: transparent;

  > .sign-calendar-cell-tooltip {
    display: flex;
    justify-content: center;
    align-self: stretch;
    width: 100%;
  }

  > .sign-calendar-cell-body {
    align-self: stretch;
  }

  .sign-calendar-points-line {
    .text-caption-3();
    color: var(--v-text-950);
  }

  .sign-calendar-points--faint {
    .text-caption-2();
    color: var(--v-text-300);
  }

  .sign-calendar-past-unsigned {
    .text-caption-3();
    color: var(--v-text-400);

    &--faint {
      color: var(--v-text-300);
    }
  }

  .sign-calendar-daynum {
    .text-caption-2b();
    color: var(--v-text-950);
  }

  /** 今日未签：实色品牌底，日期与 +积分 为静态 0 色 */
  .sign-calendar-cell-body--today-unsigned {
    .sign-calendar-daynum,
    .sign-calendar-points-line,
    .sign-calendar-points-line--hover-label {
      color: var(--v-text-static-0);
    }
  }

  /** 今日已签：与已签过日期同为浅主色底，小字为品牌主色，避免无效 background 与浅色字重不可见 */
  .sign-calendar-cell-body--today-signed {
    .sign-calendar-daynum {
      color: var(--v-text-brand-1);
    }

    .sign-calendar-today-signed-label {
      .text-caption-3b();
      color: var(--v-text-brand-1);
    }
  }

  /** 今日未签到：hover/focus 仅文案在「+积分」与「签到」间交叉渐隐，不占满列宽避免网格错位 */
  .sign-calendar-points-line--hover-label {
    position: relative;
    display: inline-block;
    vertical-align: top;
    min-height: 1em;

    .sign-calendar-points-line__label--points,
    .sign-calendar-points-line__label--action {
      transition: opacity 0.2s ease;
    }

    .sign-calendar-points-line__label--action {
      position: absolute;
      left: 50%;
      top: 0;
      transform: translateX(-50%);
      white-space: nowrap;
      opacity: 0;
      pointer-events: none;
    }
  }

  .sign-calendar-cell-body--today-unsigned:not(.sign-calendar-cell-body--today-sign-busy):hover
    .sign-calendar-points-line--hover-label,
  .sign-calendar-cell-body--today-unsigned:not(.sign-calendar-cell-body--today-sign-busy):focus-within
    .sign-calendar-points-line--hover-label {
    .sign-calendar-points-line__label--points {
      opacity: 0;
    }

    .sign-calendar-points-line__label--action {
      opacity: 1;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .sign-calendar-points-line--hover-label {
      .sign-calendar-points-line__label--points,
      .sign-calendar-points-line__label--action {
        transition: none;
      }
    }
  }

  &--other-month {
    .sign-calendar-daynum {
      color: var(--v-text-300);
      font-weight: 300;
    }

    .sign-calendar-points--faint {
      color: var(--v-text-300);
      font-weight: 300;
    }

    /** 覆盖全局 .sign-calendar-past-unsigned 的 400，与日期数字同为 300 字色 */
    .sign-calendar-past-unsigned {
      color: var(--v-text-300);
      font-weight: 300;
    }
  }

  &--signed-past {
    .sign-calendar-cell-body {
      height: 40px;
      min-height: 40px;
      padding: 4px;
      box-sizing: border-box;
      background: var(--v-alpha-primary);
    }

    .sign-calendar-daynum {
      color: var(--v-text-brand-1);
    }

    .sign-calendar-points-line {
      .text-caption-3b();
      color: var(--v-text-brand-1);
    }
  }

  &--past-unsigned {
    .sign-calendar-daynum {
      color: var(--v-text-300);
      font-weight: 300;
    }

    /** 与上面日期同档 300，避免仍继承全局 past-unsigned 的 400 */
    .sign-calendar-past-unsigned {
      color: var(--v-text-300);
      font-weight: 300;
    }
  }
}
</style>

<!-- 浮层挂载在 body，需非 scoped 才能命中 overlay-inner -->
<style lang="less">
@import '../../../../../../node_modules/@valulu/style/mixins.less';

.sign-calendar-points-tooltip-inner {
  padding: 8px 12px;

  > div {
    margin: 0;
    .text-caption-2();
    color: var(--v-text-950, rgba(0, 0, 0, 0.9));
  }

  > div + div {
    margin-top: 4px;
  }
}
</style>
