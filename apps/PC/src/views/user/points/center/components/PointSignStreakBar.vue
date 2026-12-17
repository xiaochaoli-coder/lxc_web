<script setup lang="ts">
import { SkeletonText } from '@/components/Skeleton'
import { $t } from '@/utils'
import { parseSignedDatesToPointsMap } from '@/views/user/points/center/pointSignStreakBarHelpers'
import { buildPointSignStreakWindow, signedPresenceSetFromCalendar } from '@/views/user/points/center/pointSignStreakWindow'
import { compareYmd } from '@/views/user/points/center/utils'

defineOptions({
  name: 'PointSignStreakBar'
})

const props = withDefaults(
  defineProps<{
    /** `api_pointSignCalendar` 单月结果 */
    calendarData: any | null
    calendarLoading?: boolean
    signInFlight?: boolean
  }>(),
  {
    calendarLoading: false,
    signInFlight: false
  }
)

const emit = defineEmits<{
  sign: []
}>()

const todayYmd = computed(() => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
})

const basePoints = computed(() => {
  const n = Number(props.calendarData?.baseSignPoints)
  return Number.isFinite(n) ? n : 0
})

const signedPointsByDate = computed(() =>
  parseSignedDatesToPointsMap(props.calendarData?.signedDates, basePoints.value)
)

const todaySigned = computed(() => props.calendarData?.todaySigned === true)

const windowSpec = computed(() => {
  if (!props.calendarData) return null
  const set = signedPresenceSetFromCalendar(props.calendarData.signedDates)
  return buildPointSignStreakWindow(new Date(), set)
})

interface StreakCell {
  dateStr: string
  dayNum: number
  isToday: boolean
  isTodaySignable: boolean
  pointsOrEmpty: string
  variant: 'signed' | 'todayUnsigned' | 'todaySigned' | 'future' | 'missed'
}

const cells = computed((): StreakCell[] => {
  const w = windowSpec.value
  const data = props.calendarData
  if (!w || !data) {
    return []
  }

  const t = todayYmd.value
  const ts = todaySigned.value
  const map = signedPointsByDate.value
  const base = basePoints.value

  return w.dates.map(dateStr => {
    const parts = dateStr.split('-')
    const dayNum = parts.length === 3 ? Number(parts[2]) : 0
    const isToday = dateStr === t
    const isPast = compareYmd(dateStr, t) < 0

    let variant: StreakCell['variant'] = 'future'
    let pointsOrEmpty = ''

    if (isToday && !ts) {
      variant = 'todayUnsigned'
      pointsOrEmpty = $t('points.pointsWithUnit', { n: base })
    } else if (isToday && ts) {
      variant = 'todaySigned'
      const p = map.get(dateStr) ?? 0
      pointsOrEmpty = p > 0 ? $t('points.pointsWithUnit', { n: p }) : $t('points.todaySigned')
    } else if (!isToday && map.has(dateStr)) {
      variant = 'signed'
      const p = map.get(dateStr) ?? 0
      pointsOrEmpty = p > 0 ? $t('points.pointsWithUnit', { n: p }) : ''
    } else if (isPast) {
      variant = 'missed'
      pointsOrEmpty = $t('points.unsigned')
    } else {
      variant = 'future'
      pointsOrEmpty = $t('points.pointsWithUnit', { n: base })
    }

    return {
      dateStr,
      dayNum,
      isToday,
      isTodaySignable: isToday && !ts,
      pointsOrEmpty,
      variant
    }
  })
})

const signButtonDisabled = computed(
  () =>
    props.calendarLoading
    || !props.calendarData
    || todaySigned.value
    || props.signInFlight
)

function onCellClick(cell: StreakCell) {
  if (!cell.isTodaySignable) return
  if (signButtonDisabled.value) return
  emit('sign')
}

function onCellKeydown(cell: StreakCell, event: KeyboardEvent) {
  if (event.key !== 'Enter' && event.key !== ' ') return
  event.preventDefault()
  onCellClick(cell)
}
</script>

<template>
  <div class="point-streak-bar">
    <div
      v-if="calendarLoading"
      class="point-streak-bar__row point-streak-bar__row--skeleton"
      aria-busy="true"
    >
      <div
        v-for="slot in 5"
        :key="`streak-sk-${slot}`"
        class="point-streak-bar__cell"
      >
        <div class="point-streak-bar__sk-body">
          <SkeletonText class="w-full" font="text-caption-3b" />
          <SkeletonText class="mt-4px w-full" font="text-caption-3" />
        </div>
      </div>
    </div>
    <div
      v-else
      class="point-streak-bar__row"
      role="list"
    >
      <div
        v-for="cell in cells"
        :key="cell.dateStr"
        class="point-streak-bar__cell"
        :class="{
          'point-streak-bar__cell--signed': cell.variant === 'signed' || (cell.variant === 'todaySigned'),
          'point-streak-bar__cell--missed': cell.variant === 'missed',
        }"
        role="listitem"
      >
        <div
          v-if="cell.variant === 'todayUnsigned'"
          class="point-streak-bar__body point-streak-bar__body--today-unsigned"
          :class="signInFlight && 'point-streak-bar__body--busy'"
          :role="cell.isTodaySignable ? 'button' : undefined"
          :tabindex="cell.isTodaySignable && !signButtonDisabled ? 0 : -1"
          :aria-label="$t('points.todaySignAria')"
          :aria-disabled="signButtonDisabled ? true : undefined"
          @click="onCellClick(cell)"
          @keydown="onCellKeydown(cell, $event)"
        >
          <span class="point-streak-bar__daynum point-streak-bar__daynum--on-brand">{{ cell.dayNum }}</span>
          <div class="point-streak-bar__points-wrap">
            <template v-if="!signButtonDisabled">
              <span class="point-streak-bar__ph point-streak-bar__ph--points">{{ cell.pointsOrEmpty }}</span>
              <span
                class="point-streak-bar__ph point-streak-bar__ph--action"
                aria-hidden="true"
              >{{ $t('points.signAction') }}</span>
            </template>
            <span
              v-else
              class="point-streak-bar__ph point-streak-bar__ph--static"
            >{{ cell.pointsOrEmpty }}</span>
          </div>
        </div>
        <div
          v-else-if="cell.variant === 'todaySigned'"
          class="point-streak-bar__body point-streak-bar__body--today-signed"
        >
          <span class="point-streak-bar__daynum">{{ cell.dayNum }}</span>
          <span class="point-streak-bar__signed-label">{{ $t('points.todaySigned') }}</span>
        </div>
        <div
          v-else
          class="point-streak-bar__body"
          :class="{
            'point-streak-bar__body--signed': cell.variant === 'signed',
            'point-streak-bar__body--missed': cell.variant === 'missed',
            'point-streak-bar__body--future': cell.variant === 'future',
          }"
        >
          <span class="point-streak-bar__daynum">{{ cell.dayNum }}</span>
          <span
            class="point-streak-bar__sub"
            :class="cell.variant === 'missed' && 'point-streak-bar__sub--faint'"
          >{{ cell.pointsOrEmpty }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="less">
@import '../../../../../../node_modules/@valulu/style/mixins.less';

@streak-body-h: 36px;
@streak-row-gap: 8px;

.point-streak-bar {
  position: relative;
  min-height: @streak-body-h;
  width: 100%;
  min-width: 0;

  &__sk-body {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    justify-content: center;
    gap: 4px;
    width: 100%;
    min-height: @streak-body-h;
    box-sizing: border-box;
    padding: 4px;
    border-radius: 4px;
    border: 1px solid var(--v-border-200);
    background: var(--v-bg-100);
    pointer-events: none;
  }

  &__row--skeleton {
    pointer-events: none;
  }

  /**
   * 参考 t-pagination 页码与 SignCalendar 格：等分、小圆角、可点击态
   */
  &__row {
    display: flex;
    flex-direction: row;
    flex-wrap: nowrap;
    align-items: stretch;
    justify-content: space-between;
    gap: @streak-row-gap;
    width: 100%;
  }

  &__cell {
    flex: 1 1 0;
    display: flex;
    justify-content: center;
  }

  &__body {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 4px;
    width: 100%;
    min-height: @streak-body-h;
    height: 100%;
    box-sizing: border-box;
    padding: 4px;
    border-radius: 4px;
    cursor: default;
    border: 1px solid var(--v-border-200);
    background: var(--v-bg-100);

    &--signed {
      background: var(--v-alpha-primary);
    }

    &--missed {
      .point-streak-bar__daynum {
        color: var(--v-text-300);
      }
    }

    &--future {
      .text-caption-3();
      color: var(--v-text-950);
    }

    &--today-unsigned {
      cursor: pointer;
      background: var(--v-bg-brand-1);
      border-color: transparent;

      .point-streak-bar__daynum--on-brand,
      .point-streak-bar__ph {
        color: var(--v-text-static-0);
      }
    }

    &--today-signed {
      background: var(--v-alpha-primary);
      border-color: transparent;

      .point-streak-bar__daynum {
        color: var(--v-text-brand-1);
      }
    }

    &--busy {
      pointer-events: none;
      cursor: wait;
      opacity: 0.72;
    }
  }

  &__daynum {
    .text-caption-3b();
    color: var(--v-text-950);
  }

  &__signed-label {
    .text-caption-3b();
    color: var(--v-text-brand-1);
    line-height: 12px;
    min-height: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
  }

  &__sub {
    .text-caption-3();
    color: var(--v-text-950);
    text-align: center;
    line-height: 12px;
    min-height: 12px;
    display: flex;
    align-items: center;
    justify-content: center;

    &--faint {
      color: var(--v-text-400);
    }
  }

  /** 与 `__sub` 同高同对齐，避免「今日签到 + hover 签到」格与其它格第二行行高/垂直中心不一致 */
  &__points-wrap {
    position: relative;
    min-height: 12px;
    line-height: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    text-align: center;
  }

  &__ph {
    .text-caption-3();
    transition: opacity 0.2s ease;

    &--action {
      position: absolute;
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%);
      white-space: nowrap;
      opacity: 0;
      pointer-events: none;
    }
  }

  .point-streak-bar__body--today-unsigned:not(.point-streak-bar__body--busy):hover .point-streak-bar__ph--points,
  .point-streak-bar__body--today-unsigned:not(.point-streak-bar__body--busy):focus-within
    .point-streak-bar__ph--points {
    opacity: 0;
  }

  .point-streak-bar__body--today-unsigned:not(.point-streak-bar__body--busy):hover .point-streak-bar__ph--action,
  .point-streak-bar__body--today-unsigned:not(.point-streak-bar__body--busy):focus-within
    .point-streak-bar__ph--action {
    opacity: 1;
  }

  .point-streak-bar__ph--static {
    color: var(--v-text-static-0);
  }
}

@media (prefers-reduced-motion: reduce) {
  .point-streak-bar__ph {
    transition: none;
  }
}
</style>
