<script setup lang="ts">
import dayjs from 'dayjs'
import { useAppStore } from '@/stores/app'
import { pad2 } from '@/views/user/points/utils.ts'

interface ProfitLossCalendarCell {
  day: number
  dateStr: string
  isOtherMonth?: boolean
}

interface ProfitLossDayRecord {
  date: string
  value: number
}

const CALENDAR_COLUMNS = 7

const appStore = useAppStore()

const displayMonth = ref(dayjs().format('YYYY-MM'))
const pnlByDate = ref<Map<string, number>>(new Map())
const calendarLoading = ref(false)

function parseYyyyMm(ym: string) {
  const [year, month] = ym.split('-').map(Number)
  return { year, month }
}

function buildCalendarGrid(ym: string) {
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

  const cells: ProfitLossCalendarCell[] = []
  for (let index = 0; index < mondayOffset; index++) {
    const day = startPrevDay + index
    cells.push({
      day,
      dateStr: `${prevYear}-${pad2(prevMonthNum)}-${pad2(day)}`,
      isOtherMonth: true
    })
  }

  for (let day = 1; day <= lastDay; day++) {
    cells.push({
      day,
      dateStr: `${year}-${pad2(month)}-${pad2(day)}`,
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
  while (cells.length % CALENDAR_COLUMNS !== 0) {
    cells.push({
      day: trailDay,
      dateStr: `${nextYear}-${pad2(nextMonthNum)}-${pad2(trailDay)}`,
      isOtherMonth: true
    })
    trailDay += 1
  }
  return cells
}

const calendarCells = computed(() => buildCalendarGrid(displayMonth.value))

const displayMonthTitle = computed(() => {
  const { year, month } = parseYyyyMm(displayMonth.value)
  return $t('points.calendarYearMonth', { year, month: pad2(month) })
})

const weekLabels = computed(() => [
  $t('points.weekdayMon'),
  $t('points.weekdayTue'),
  $t('points.weekdayWed'),
  $t('points.weekdayThu'),
  $t('points.weekdayFri'),
  $t('points.weekdaySat'),
  $t('points.weekdaySun')
])

/** 后续替换为接口：按 YYYY-MM 拉取当月每日盈亏 */
async function fetchMonthProfitLoss(month: string): Promise<ProfitLossDayRecord[]> {
  await new Promise(resolve => setTimeout(resolve, 120))
  const { year, month: monthNum } = parseYyyyMm(month)
  const lastDay = new Date(year, monthNum, 0).getDate()
  const records: ProfitLossDayRecord[] = []

  for (let day = 1; day <= lastDay; day++) {
    if (Math.random() > 0.28) {
      const sign = Math.random() > 0.48 ? 1 : -1
      const magnitude = Math.floor(Math.random() * 48000) + 1000
      records.push({
        date: `${year}-${pad2(monthNum)}-${pad2(day)}`,
        value: sign * magnitude
      })
    }
  }
  return records
}

async function loadCalendarData() {
  const month = displayMonth.value
  if (!month) return

  calendarLoading.value = true
  try {
    const records = await fetchMonthProfitLoss(month)
    const nextMap = new Map<string, number>()
    records.forEach(record => {
      nextMap.set(record.date, record.value)
    })
    pnlByDate.value = nextMap
  } finally {
    calendarLoading.value = false
  }
}

function prevMonth() {
  displayMonth.value = dayjs(`${displayMonth.value}-01`).subtract(1, 'month').format('YYYY-MM')
  loadCalendarData()
}

function nextMonth() {
  displayMonth.value = dayjs(`${displayMonth.value}-01`).add(1, 'month').format('YYYY-MM')
  loadCalendarData()
}

function cellPnL(dateStr: string) {
  return pnlByDate.value.get(dateStr)
}

function formatPnL(value: number) {
  const formatted = $b(value).abs().toFormatKMB({ decimalPlaces: 0 })
  return value > 0 ? `+${formatted}` : `-${formatted}`
}

function cellTone(dateStr: string, isOtherMonth?: boolean) {
  if (isOtherMonth) return 'other'
  const value = cellPnL(dateStr)
  if (value === undefined || value === 0) return 'neutral'
  return value > 0 ? 'profit' : 'loss'
}

onMounted(() => {
  loadCalendarData()
})
</script>

<template>
  <v-card
    :title="$t('user.profitLossCalendarTitle')"
    font="text-body-1b"
    :background-color="appStore.semanticColor.bg['000']"
    class="profit-loss-calendar flex flex-col h-full"
    style="height: 426px !important;"
  >
    <div
      class="profit-loss-calendar-wrapper flex flex-col flex-1 min-h-0 px-4px"
    >
      <div class="profit-loss-calendar-nav">
        <button
          type="button"
          class="profit-loss-calendar-nav-btn"
          :disabled="calendarLoading"
          @click="prevMonth"
        >
          <v-svg-icon
            icon="TaillessLineArrowLeft1"
            :size="16"
            :color="appStore.semanticColor.icon['600']"
          />
        </button>
        <span class="profit-loss-calendar-month text-body-3b color-text-950">{{ displayMonthTitle }}</span>
        <button
          type="button"
          class="profit-loss-calendar-nav-btn"
          :disabled="calendarLoading"
          @click="nextMonth"
        >
          <v-svg-icon
            icon="TaillessLineArrowRight1"
            :size="16"
            :color="appStore.semanticColor.icon['600']"
          />
        </button>
      </div>

      <div class="profit-loss-calendar-weekdays">
        <span
          v-for="label in weekLabels"
          :key="label"
          class="profit-loss-calendar-weekday text-body-3b color-text-600"
        >
          {{ label }}
        </span>
      </div>

      <t-loading :loading="calendarLoading" class="profit-loss-calendar-grid-wrap flex-1 min-h-0">
        <div
          class="profit-loss-calendar-grid"
          :class="[
            calendarLoading && 'profit-loss-calendar-grid--loading',
          ]"
        >
          <div
            v-for="cell in calendarCells"
            :key="cell.dateStr"
            class="profit-loss-calendar-cell"
            :class="`profit-loss-calendar-cell--${cellTone(cell.dateStr, cell.isOtherMonth)}`"
          >
            <span
              class="profit-loss-calendar-day"
              :class="cell.isOtherMonth ? 'text-caption-2 color-text-300' : 'text-caption-2b color-text-950'"
            >
              {{ cell.day }}
            </span>
            <span
              v-if="!cell.isOtherMonth && cellPnL(cell.dateStr) !== undefined && cellPnL(cell.dateStr) !== 0"
              class="profit-loss-calendar-value text-caption-3"
            >
              {{ formatPnL(cellPnL(cell.dateStr)!) }}
            </span>
          </div>
        </div>
      </t-loading>
    </div>
  </v-card>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

.profit-loss-calendar {
  :deep(.v-card__body) {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-height: 0;
  }
}

.profit-loss-calendar-wrapper {
  padding-top: 0;
}

.profit-loss-calendar-nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
  padding: 8px 12px;
  border: 1px solid var(--v-border-200);
}

.profit-loss-calendar-nav-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  padding: 0;
  border: none;
  background: transparent;
  cursor: pointer;

  &:disabled {
    cursor: not-allowed;
    opacity: 0.48;
  }
}

.profit-loss-calendar-month {
  flex: 1;
  text-align: center;
}

.profit-loss-calendar-weekdays {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 4px;
  margin-bottom: 8px;
}

.profit-loss-calendar-weekday {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 24px;
}

.profit-loss-calendar-grid-wrap {
  display: flex;
  flex-direction: column;
  min-height: 0;

  :deep(.t-loading__parent) {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-height: 0;
  }
}

.profit-loss-calendar-grid {
  display: grid;
  flex: 1;
  grid-template-columns: repeat(7, 1fr);
  gap: 8px;
  min-height: 0;

  &--loading {
    opacity: 0.88;
    pointer-events: none;
  }
}

.profit-loss-calendar-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  min-width: 0;
  height: 100%;
  padding: 4px 2px;
  box-sizing: border-box;

  &--profit {
    background-color: var(--v-state-success-50);

    .profit-loss-calendar-value {
      color: var(--v-state-success-500);
    }
  }

  &--loss {
    background-color: var(--v-state-error-50);

    .profit-loss-calendar-value {
      color: var(--v-state-error-500);
    }
  }

  &--other,
  &--neutral {
    background-color: transparent;
  }
}

.profit-loss-calendar-day,
.profit-loss-calendar-value {
  flex-shrink: 0;
  line-height: 1.2;
}

.profit-loss-calendar-value {
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
