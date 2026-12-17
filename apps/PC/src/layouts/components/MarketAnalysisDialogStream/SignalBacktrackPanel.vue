<script lang="ts" setup>
import { api_postTokenMarketAnalysisHistoryDailySnapshot } from '@valulu/api/ai'
import { useWatcher } from 'alova/client'
import DayCard from './signalBacktrack/DayCard.vue'
import DayListHeader from './signalBacktrack/DayListHeader.vue'
import { BACKTRACK_SNAPSHOT_DAYS, mapDailySnapshotToBacktrackDays } from './signalBacktrack/mapDailySnapshot'
import { useMarketWinRate } from './signalBacktrack/useMarketWinRate'
import WinRateOverview from './signalBacktrack/WinRateOverview.vue'

interface Props {
  active?: boolean
  btcIcon?: string
  ethIcon?: string
}

const props = withDefaults(defineProps<Props>(), {
  active: false
})

const activeRef = toRef(() => props.active)

const { winRateBtc, winRateEth, loading: winRateLoading } = useMarketWinRate(activeRef)

const { data: snapshotData, loading: snapshotLoading } = useWatcher(
  () => api_postTokenMarketAnalysisHistoryDailySnapshot({ days: BACKTRACK_SNAPSHOT_DAYS }),
  [activeRef],
  {
    immediate: true,
    middleware: (_context, next) => {
      if (!activeRef.value)
        return
      next()
    }
  }
)

const dayList = computed(() => mapDailySnapshotToBacktrackDays(snapshotData.value ?? []))
const listEmpty = computed(() => !snapshotLoading.value && !dayList.value.length)
const listExpanded = ref(false)
const showListToggle = computed(() => dayList.value.length > 1)
const visibleDayList = computed(() => {
  if (listExpanded.value)
    return dayList.value
  return dayList.value.slice(0, 1)
})

function toggleListExpanded() {
  listExpanded.value = !listExpanded.value
}
</script>

<template>
  <div class="signal-backtrack-panel flex flex-col gap-16px flex-shrink-0">
    <t-loading :loading="winRateLoading" size="small">
      <WinRateOverview
        :win-rate-btc="winRateBtc"
        :win-rate-eth="winRateEth"
        :btc-icon="props.btcIcon"
        :eth-icon="props.ethIcon"
      />
    </t-loading>

    <t-loading :loading="snapshotLoading" size="small">
      <div v-if="listEmpty" class="text-caption-1 color-text-500 text-center p-16px">
        {{ $t('marketAnalysisDialog.emptyContent') }}
      </div>
      <div v-else class="signal-backtrack-panel__list">
        <DayListHeader
          :expanded="listExpanded"
          :show-toggle="showListToggle"
          @toggle="toggleListExpanded"
        />
        <DayCard
          v-for="day in visibleDayList"
          :key="day.dateKey"
          :day="day"
          :btc-icon="props.btcIcon"
          :eth-icon="props.ethIcon"
        />
      </div>
    </t-loading>
  </div>
</template>

<style lang="less" scoped>
@import '@/styles/mixin';
</style>
