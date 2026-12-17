<script setup lang="ts">
import { api_pointSignCalendar } from '@valulu/api/point'
import SvgIcon from '@/components/SvgIcon'
import { buildPointSignWeekWindow } from '@/pages/point/logic/buildPointSignWeekWindow'
import { nextContinuousMilestoneHint, resolveTierBubbleForWeek } from '@/pages/point/logic/resolveTierBubbleForWeek'
import { parseSignedPointsMap, signedPresenceSetFromCalendar } from '@/pages/point/logic/signedDates'
import { compareYmd, formatMmDd, formatYyyyMm, todayYmd } from '@/pages/point/logic/utils'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'

const props = withDefaults(defineProps<{
  signInFlight?: boolean
}>(), {
  signInFlight: false
})

const emit = defineEmits<{
  sign: []
}>()

const appStore = useAppStore()
const calendarData = ref<any>(null)
const calendarLoading = ref(false)

const today = computed(() => todayYmd())

async function fetchCalendar() {
  const now = new Date()
  const month = formatYyyyMm(now.getFullYear(), now.getMonth())
  calendarLoading.value = true
  try {
    calendarData.value = await api_pointSignCalendar({ month })
  } finally {
    calendarLoading.value = false
  }
}

async function reload() {
  await fetchCalendar()
}

onMounted(() => {
  void fetchCalendar()
})

defineExpose({ reload })

const basePoints = computed(() => {
  const num = Number(calendarData.value?.baseSignPoints)
  return Number.isFinite(num) ? num : 0
})

const todaySigned = computed(() => calendarData.value?.todaySigned === true)

const signedSet = computed(() =>
  signedPresenceSetFromCalendar(calendarData.value?.signedDates)
)

const signedPointsMap = computed(() =>
  parseSignedPointsMap(calendarData.value?.signedDates, basePoints.value)
)

const windowSpec = computed(() => {
  if (!calendarData.value) return null
  return buildPointSignWeekWindow(today.value)
})

const tiersList = computed(() => {
  const list = calendarData.value?.tiers
  return Array.isArray(list) ? list : []
})

const tierBubble = computed(() => {
  const spec = windowSpec.value
  if (!spec || !calendarData.value) return null
  return resolveTierBubbleForWeek(
    spec.dates,
    today.value,
    Number(calendarData.value.continuousDays) || 0,
    todaySigned.value,
    tiersList.value
  )
})

const milestoneHint = computed(() => {
  if (!calendarData.value) return ''
  const hint = nextContinuousMilestoneHint(
    Number(calendarData.value.continuousDays) || 0,
    tiersList.value
  )
  if (!hint) return $t('points.milestoneKeepGoing')
  if (hint.need === 1) return $t('points.tierNeedOneContinuous', { extra: hint.extra })
  return $t('points.tierNeedNContinuous', { n: hint.need, extra: hint.extra })
})

interface WeekCell {
  dateStr: string
  pointsLabel: string
  statusLabel: string
  variant: 'missed' | 'signed' | 'today' | 'future'
  showCheck: boolean
  showStar: boolean
}

const weekCells = computed((): WeekCell[] => {
  const spec = windowSpec.value
  const data = calendarData.value
  if (!spec || !data) return []

  const todayYmdValue = today.value
  const todaySignedValue = todaySigned.value
  const base = basePoints.value
  const pointsMap = signedPointsMap.value

  return spec.dates.map(dateStr => {
    const isToday = dateStr === todayYmdValue
    const isPast = compareYmd(dateStr, todayYmdValue) < 0
    const isSigned = signedSet.value.has(dateStr)

    let variant: WeekCell['variant'] = 'future'
    let statusLabel = formatMmDd(dateStr)
    let showCheck = false
    let showStar = false
    let pointsLabel = $t('points.pointQuickPlusPoints', { n: base })

    if (isToday && !todaySignedValue) {
      variant = 'today'
      statusLabel = formatMmDd(dateStr)
      showStar = true
    } else if (isToday && todaySignedValue) {
      variant = 'today'
      statusLabel = $t('points.todaySigned')
      showCheck = true
      pointsLabel = $t('points.pointQuickPlusPoints', { n: pointsMap.get(dateStr) ?? base })
    } else if (isSigned) {
      variant = 'signed'
      statusLabel = $t('points.todaySigned')
      showCheck = true
      pointsLabel = $t('points.pointQuickPlusPoints', { n: pointsMap.get(dateStr) ?? base })
    } else if (isPast) {
      variant = 'missed'
      statusLabel = $t('points.unsigned')
    } else {
      variant = 'future'
      showStar = true
    }

    return {
      dateStr,
      pointsLabel,
      statusLabel,
      variant,
      showCheck,
      showStar
    }
  })
})

const signDisabled = computed(
  () => calendarLoading.value || !calendarData.value || todaySigned.value || props.signInFlight
)

const signLabel = computed(() =>
  todaySigned.value ? $t('points.signButtonTodayDone') : $t('points.signButtonDo')
)

const continuousDays = computed(() => Number(calendarData.value?.continuousDays) || 0)

const continuousSignParts = computed(() => {
  void appStore.locale
  const marker = '__n__'
  const text = $t('points.continuousSignDays', { n: marker })
  const segments = text.split(marker)
  return {
    before: segments[0] ?? '',
    after: segments[1] ?? ''
  }
})

function onSignClick() {
  if (signDisabled.value) return
  emit('sign')
}
</script>

<template>
  <view class="sign-week-card">
    <view v-if="calendarLoading && !calendarData" class="sign-week-card__loading">
      <wd-loading />
    </view>
    <template v-else-if="calendarData">
      <view class="sign-week-card__hero">
        <view class="sign-week-card__hero-title text-body-2b color-text-950">
          <text>{{ continuousSignParts.before }}</text>
          <text class="color-text-brand-1">
            {{ continuousDays }}
          </text>
          <text>{{ continuousSignParts.after }}</text>
        </view>
        <text class="mt-8rpx text-caption-1 color-text-600">
          {{ milestoneHint }}
        </text>
      </view>

      <view class="sign-week-card__week">
        <view
          v-for="(cell, cellIndex) in weekCells"
          :key="cell.dateStr"
          class="sign-week-card__cell"
        >
          <view :class="`sign-week-card__cell-inner--${cell.variant}`" class="sign-week-card__cell-inner p-12rpx">
            <view
              v-if="tierBubble && tierBubble.cellIndex === cellIndex"
              class="sign-week-card__tier-bubble text-caption-2 color-text-000"
            >
              +{{ tierBubble.rewardPoints }}
            </view>
            <text class="sign-week-card__points text-caption-2b color-text-950" :class="{ 'color-text-brand-1': cell.variant === 'today' }">
              {{ cell.pointsLabel }}
            </text>
            <view class="sign-week-card__icon-wrap">
              <SvgIcon
                v-if="cell.showCheck"
                icon="CheckCircleSucess"
                size="40"
                :fixed-color="[appStore.semanticColor.icon['950'], appStore.semanticColor.icon['brand-1']]"
              />
              <SvgIcon
                v-else
                icon="PointCoin"
                size="40"
                :fixed-color="false"
                :color="cell.variant === 'missed' ? appStore.semanticColor.icon['300'] : appStore.semanticColor.icon['brand-1']"
              />
            </view>
          </view>
          <text class="sign-week-card__status text-caption-2 color-text-600">
            {{ cell.statusLabel }}
          </text>
        </view>
      </view>

      <wd-button
        class="sign-week-card__sign-btn"
        type="primary"
        size="large"
        block
        :disabled="signDisabled"
        :loading="signInFlight"
        @click="onSignClick"
      >
        {{ signLabel }}
      </wd-button>
    </template>
  </view>
</template>

<style scoped lang="less">
.sign-week-card {
  margin: 16rpx 32rpx;
  padding: 32rpx;
  background: var(--v-bg-000);
  box-shadow: 0 2rpx 16rpx rgb(0 0 0 / 4%);

  &__loading {
    display: flex;
    justify-content: center;
    padding: 48rpx 0;
  }

  &__hero {
    display: flex;
    flex-direction: column;
  }

  &__hero-title {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 8rpx;
  }

  &__week {
    display: flex;
    gap: 8rpx;
    margin-top: 32rpx;
    padding-top: 24rpx;
  }

  &__cell {
    position: relative;
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16rpx;
    min-width: 0;
  }

  &__cell-inner {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 6rpx;
    background-color: var(--v-bg-50);
    &--today {
      background: var(--v-bg-brand-1-light);
    }

    &--missed {
      opacity: 0.45;
    }
  }

  &__tier-bubble {
    position: absolute;
    top: -52rpx;
    left: 50%;
    transform: translateX(-50%);
    padding: 4rpx 12rpx;
    background: var(--v-bg-200);
    white-space: nowrap;
  }

  &__points {
    white-space: nowrap;
  }

  &__icon-wrap {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 48rpx;
    height: 48rpx;
  }

  &__icon-placeholder {
    width: 40rpx;
    height: 40rpx;
  }

  &__status {
    text-align: center;
    word-break: break-all;
  }

  &__sign-btn {
    margin-top: 32rpx;
  }
}
</style>
