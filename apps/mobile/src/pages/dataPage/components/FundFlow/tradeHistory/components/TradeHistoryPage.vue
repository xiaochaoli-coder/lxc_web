<script setup lang="ts">
import type { TradeHistoryVariantKey } from '../config'
import { CapitalFlow } from '@valulu/enums'
import SelectPopup from '@/components/SelectPopup'
import SvgIcon from '@/components/SvgIcon'
import TagTabs from '@/components/TagTabs'
import TokenPopup from '@/components/TokenPopup'
import { FadeTransition } from '@/components/Transition'
import { useFullSwitch } from '@/hooks/useFullSwitch'
import { useAppStore } from '@/stores/app'
import { useTradeHistory } from '../composables/useTradeHistory'
import { TRADE_HISTORY_VARIANTS } from '../config'
import { ChartType, ShowType } from '../types'
import HistoryIconToggle from './HistoryIconToggle.vue'
import TradeHistoryPanel from './TradeHistoryPanel.vue'

interface Props {
  variant: TradeHistoryVariantKey
}

const props = defineProps<Props>()
const { isFullscreen, handleFullSwitch, safeAreaTop } = useFullSwitch()

const appStore = useAppStore()
const variantConfig = computed(() => TRADE_HISTORY_VARIANTS[props.variant])

const {
  flow,
  type,
  time,
  timeOptions,
  timeParticle,
  timeParticleOptions,
  tagList,
  showType,
  chartType,
  data,
  tableData,
  columns,
  loading,
  mockNumber,
  vsTokenId,
  onTokenChange,
  onEmptyToken,
  onTagListChange
} = useTradeHistory(props.variant)

watch(() => isFullscreen.value, () => {
  if (isFullscreen.value) {
    tagList.value = [...variantConfig.value.fullScreenTagList]
  } else {
    tagList.value = [...variantConfig.value.defaultTagList]
  }
})

const spotFuturesOptions = computed(() => [
  { label: $t('route.Spot'), value: CapitalFlow.SPOT_AGGREGATION },
  { label: $t('route.Futures'), value: CapitalFlow.FUTURES_AGGREGATION }
])

const tokenQueryParams = computed(() => ({
  isBinance: true,
  hasBinanceType: true,
  tradeType: type.value
}))

const showTypeOptions = computed(() => [
  { icon: 'Dashboard4' as const, value: ShowType.TABLE },
  { icon: 'GraphIncrease' as const, value: ShowType.CHART }
])

const chartTypeOptions = computed(() => [
  { icon: 'Baseline1' as const, value: ChartType.LINE },
  { icon: 'Baseline2' as const, value: ChartType.BAR }
])

const panelFullscreenTop = computed(() => {
  if (!isFullscreen.value) {
    return undefined
  }
  const offset = showType.value === ShowType.CHART ? 132 : 72
  return `${safeAreaTop.value + offset}rpx`
})
</script>

<template>
  <view class="trade-history">
    <view class="mt-16rpx flex items-center justify-between gap-16rpx">
      <TagTabs v-model="type" :options="spotFuturesOptions" />
      <SelectPopup v-model="time" :options="timeOptions" :title="$t('AIGEMs.timePeriod')" :z-index="202">
        <template #activator="{ props: activatorProps, option }">
          <view v-bind="activatorProps" class="flex shrink-0 items-center gap-8rpx text-caption-2b color-text-950">
            <text class="whitespace-nowrap">
              {{ option?.label || $t('AIGEMs.timePeriod') }}
            </text>
            <v-svg-icon icon="TaillessLineArrowDown1" size="22rpx" :color="appStore.semanticColor.icon['500']" />
          </view>
        </template>
      </SelectPopup>
    </view>

    <view
      class="token-chart-type-filter"
      :class="{ fullscreen: isFullscreen }"
      :style="isFullscreen ? { paddingTop: `${safeAreaTop + 16}rpx` } : undefined"
    >
      <view class="mt-16rpx flex items-center justify-between gap-16rpx">
        <TokenPopup
          v-model="vsTokenId"
          init-on-first-load
          :query-params="tokenQueryParams"
          @change="onTokenChange"
          @empty="onEmptyToken"
        >
          <template #activator="{ props: activatorProps, item }">
            <view v-bind="activatorProps" class="min-w-0 flex-1 truncate text-caption-2 color-text-500">
              <text class="color-text-brand-1">
                {{ item?.symbol || '—' }}
              </text>
              <text>
                {{ ` ${$t(variantConfig.subtitleKey)} ($)` }}
              </text>
            </view>
          </template>
        </TokenPopup>
        <HistoryIconToggle v-model="showType" :options="showTypeOptions" />
        <SvgIcon icon="FullSwitch" size="56rpx" :color="appStore.semanticColor.icon['950']" @click="handleFullSwitch" />
      </view>

      <view v-if="showType === ShowType.CHART" class="chart-type-filter mt-16rpx flex items-center justify-end gap-16rpx">
        <TagTabs v-model="timeParticle" size="small" :options="timeParticleOptions" />
        <HistoryIconToggle v-model="chartType" :options="chartTypeOptions" />
      </view>
    </view>

    <FadeTransition>
      <TradeHistoryPanel
        class="trade-history__panel mt-16rpx"
        :class="{ 'fullscreen': isFullscreen, 'is-chart': showType === ShowType.CHART }"
        :style="isFullscreen ? { top: panelFullscreenTop } : undefined"
        :flow
        :show-type
        :chart-type
        :time-particle
        :data
        :table-data
        :columns
        :loading
        :mock-number
        :tag-list
        @tag-list-change="onTagListChange"
      />
    </FadeTransition>
  </view>
</template>

<style scoped lang="less">
.trade-history {
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  .token-chart-type-filter {
    &.fullscreen {
      width: 100vw;
      position: fixed;
      padding: 0 32rpx 0;
      top: 0;
      left: 0;
      z-index: 10000;
      background: var(--v-bg-000);
      .chart-type-filter {
        padding-left: 106rpx;
      }
    }
  }
  &__panel {
    flex: 1;
    min-height: 0;
    &.fullscreen {
      width: 100vw;
      height: 100vh;
      position: fixed;
      padding: 16rpx 32rpx 0;
      left: 0;
      z-index: 9999;
      background: var(--v-bg-000);
    }
  }
}
</style>
