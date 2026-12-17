<script lang="ts" setup>
import type { BacktrackCoinRow, BacktrackDayItem } from './types'
import CoinImage from '@/components/CoinImage'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'
import KlineSparkline from './KlineSparkline.vue'

interface Props {
  day: BacktrackDayItem
  btcIcon?: string
  ethIcon?: string
}

const props = defineProps<Props>()
const appStore = useAppStore()

function weekdayLabel(label: string) {
  return $t(`marketAnalysisDialog.${label}`)
}

function coinIcon(symbol: 'BTC' | 'ETH') {
  return symbol === 'BTC' ? props.btcIcon : props.ethIcon
}

function signalSegmentClass(segment: BacktrackCoinRow['signalChain'][number]) {
  if (segment.tone === 'bull')
    return 'coin-row__signal-segment--bull'
  if (segment.tone === 'bear')
    return 'coin-row__signal-segment--bear'
  if (segment.tone === 'missing')
    return 'coin-row__signal-segment--missing'
  return 'coin-row__signal-segment--neutral'
}

function changeClass(change: string) {
  if (change.startsWith('+'))
    return 'coin-row__change--up'
  if (change.startsWith('-'))
    return 'coin-row__change--down'
  return ''
}

function klineStrokeColor(change: string) {
  if (change.startsWith('+'))
    return appStore.semanticColor.state.success['500']
  if (change.startsWith('-'))
    return appStore.semanticColor.state.error['500']
  return appStore.semanticColor.state.warning['500']
}
</script>

<template>
  <div class="day-card">
    <div class="backtrack-table__layout">
      <div class="backtrack-table__date flex flex-col items-center justify-center">
        <div class="text-caption-1b color-text-950">
          {{ props.day.dateLabel }}
        </div>
        <div
          class="day-card__weekday text-caption-2"
          :class="props.day.isToday && 'day-card__weekday--today'"
        >
          {{ weekdayLabel(props.day.weekdayLabel) }}
        </div>
      </div>
      <div class="backtrack-table__rows">
        <div
          v-for="row in props.day.rows"
          :key="`${props.day.dateKey}-${row.symbol}`"
          class="backtrack-table__row coin-row"
        >
          <div class="backtrack-table__col-token flex items-center gap-4px">
            <CoinImage :src="coinIcon(row.symbol)" size="16" />
            <span class="text-caption-2 color-text-600">{{ row.symbol }}</span>
          </div>
          <div class="backtrack-table__col-signal flex flex-wrap items-center gap-2px text-caption-2">
            <template v-for="(segment, index) in row.signalChain" :key="index">
              <span v-if="index > 0" class="coin-row__signal-sep color-text-400">→</span>
              <span class="coin-row__signal-segment" :class="signalSegmentClass(segment)">
                {{ segment.text }}
              </span>
            </template>
          </div>
          <div class="backtrack-table__col-kline">
            <KlineSparkline :points="row.klinePoints" :stroke-color="klineStrokeColor(row.dailyChange)" />
          </div>
          <div class="backtrack-table__col-change text-caption-2 coin-row__change" :class="changeClass(row.dailyChange)">
            {{ row.dailyChange }}
          </div>
          <div class="backtrack-table__col-conclusion text-caption-2 coin-row__conclusion">
            {{ row.conclusionRatio }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="less" scoped>
@import './_backtrackTable.less';

.day-card {
  background: var(--v-bg-50);
  margin-bottom: 8px;

  &__weekday {
    margin-top: 4px;
    color: var(--v-text-500);

    &--today {
      color: var(--v-text-brand-1);
    }
  }
}

.coin-row {
  &__signal-sep {
    flex-shrink: 0;
  }

  &__signal-segment {
    &--missing {
      color: var(--v-text-500);
    }

    &--bull {
      color: var(--v-state-success-500);
    }

    &--bear {
      color: var(--v-state-error-500);
    }

    &--neutral {
      color: var(--v-state-warning-500);
    }
  }

  &__change {
    font-weight: 600;

    &--up {
      color: var(--v-state-success-500);
    }

    &--down {
      color: var(--v-state-error-500);
    }
  }

  &__conclusion {
    font-weight: 600;
    color: var(--v-text-950);
  }
}
</style>
