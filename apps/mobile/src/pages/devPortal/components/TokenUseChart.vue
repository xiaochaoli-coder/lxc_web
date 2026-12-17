<script setup lang="ts">
import type { ValueClawCreditConsumeStatItem } from '@valulu/api/valueClaw'
import type { EChartsOption } from 'echarts'
import { api_valueClawCreditConsumeStatSearch } from '@valulu/api/valueClaw'
import { useWatcher } from 'alova/client'
import dayjs from 'dayjs'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'

type TimeRange = '7d' | '30d' | '1m'

const appStore = useAppStore()
const userStore = useUserStore()

const timeRange = ref<TimeRange>('7d')

const timeRangeOptions = computed(() => [
  { label: $t('devPortal.near7Days'), value: '7d' as const },
  { label: $t('devPortal.near30Days'), value: '30d' as const },
  { label: $t('devPortal.thisMonth'), value: '1m' as const }
])

const tokenUseParams = ref({
  startTime: dayjs().subtract(7, 'day').format('YYYY-MM-DD'),
  endTime: dayjs().format('YYYY-MM-DD')
})

function handleTimeRangeChange(value: TimeRange) {
  timeRange.value = value
  const today = dayjs()
  if (value === '7d') {
    tokenUseParams.value.startTime = today.subtract(7, 'day').format('YYYY-MM-DD')
    tokenUseParams.value.endTime = today.format('YYYY-MM-DD')
  } else if (value === '30d') {
    tokenUseParams.value.startTime = today.subtract(30, 'day').format('YYYY-MM-DD')
    tokenUseParams.value.endTime = today.format('YYYY-MM-DD')
  } else {
    tokenUseParams.value.startTime = today.startOf('month').format('YYYY-MM-DD')
    tokenUseParams.value.endTime = today.format('YYYY-MM-DD')
  }
}

const { data: tokenUseData, loading } = useWatcher(
  () => api_valueClawCreditConsumeStatSearch({
    startTime: tokenUseParams.value.startTime,
    endTime: tokenUseParams.value.endTime
  }),
  [() => tokenUseParams.value.startTime, () => tokenUseParams.value.endTime],
  {
    initialData: (): ValueClawCreditConsumeStatItem[] => [],
    immediate: true,
    middleware: (context, next) => {
      if (!userStore.isLogin) return
      next()
    }
  }
)

const chartData = computed(() => {
  const items = tokenUseData.value || []
  return {
    dates: items.map((item: ValueClawCreditConsumeStatItem) => dayjs(item.statDate).format('M-D')),
    values: items.map((item: ValueClawCreditConsumeStatItem) => Number(item.consumeAmount))
  }
})

const option = computed<EChartsOption>(() => {
  const { dates, values } = chartData.value
  return {
    backgroundColor: 'transparent',
    grid: {
      left: 8,
      right: 8,
      top: 16,
      bottom: 24
    },
    tooltip: {
      trigger: 'axis',
      confine: true
    },
    xAxis: {
      type: 'category',
      data: dates,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: {
        color: appStore.semanticColor.text['500'],
        fontSize: 10
      }
    },
    yAxis: {
      type: 'value',
      splitLine: {
        show: true,
        lineStyle: {
          color: appStore.semanticColor.border['50'],
          width: 1,
          type: 'solid'
        }
      },
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: {
        color: appStore.semanticColor.text['500'],
        fontSize: 10
      }
    },
    series: [
      {
        type: 'line',
        smooth: false,
        symbol: 'none',
        data: values,
        itemStyle: {
          color: appStore.semanticColor.state['brand-1']['500']
        },
        lineStyle: {
          width: 2
        },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(61, 106, 242, 0.6)' },
              { offset: 0.3, color: 'rgba(61, 106, 242, 0.2)' },
              { offset: 1, color: 'rgba(61, 106, 242, 0)' }
            ]
          }
        }
      }
    ]
  }
})
</script>

<template>
  <view class="token-use-chart">
    <view class="token-use-chart__header">
      <text class="text-body-3b color-text-950">
        {{ $t('devPortal.tokenConsumptionTrendValueClaw') }}
      </text>
      <view class="token-use-chart__tabs">
        <view
          v-for="item in timeRangeOptions"
          :key="item.value"
          class="token-use-chart__tab"
          :class="{ 'token-use-chart__tab--active': timeRange === item.value }"
          @click="handleTimeRangeChange(item.value)"
        >
          <text class="text-caption-1">
            {{ item.label }}
          </text>
        </view>
      </view>
    </view>
    <view class="token-use-chart__body">
      <v-Echarts v-if="tokenUseData.length || loading" :option="option" :watermark="false" style="height: 400rpx" />
      <v-empty v-else />
    </view>
  </view>
</template>

<style scoped lang="less">
.token-use-chart {
  padding: 0 32rpx 32rpx;

  &__header {
    display: flex;
    flex-direction: column;
    gap: 24rpx;
  }

  &__tabs {
    display: flex;
    gap: 16rpx;
  }

  &__tab {
    padding: 8rpx 24rpx;
    border: 2rpx solid var(--v-border-200);
    color: var(--v-text-600);

    &--active {
      background-color: var(--v-bg-brand-1);
      border-color: var(--v-bg-brand-1);
      color: var(--v-text-static-0);
    }
  }

  &__body {
    margin-top: 24rpx;
  }
}
</style>
