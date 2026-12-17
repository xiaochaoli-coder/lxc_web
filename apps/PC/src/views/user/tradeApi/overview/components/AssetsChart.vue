<script setup lang="ts">
import type { ECharts, EChartsOption } from 'echarts'
import { api_getTradeApiAssetTrend } from '@valulu/api/tradeApi'
import { useElementSize } from '@vueuse/core'
import { useRequest } from 'alova/client'
import dayjs from 'dayjs'
import Echarts from '@/components/Echarts/index.vue'
import Empty from '@/components/Empty'
import Tabs from '@/components/Tabs'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user.ts'

const props = withDefaults(defineProps<{
  title?: string
  height?: number
  watermark?: boolean
  timeRangeTab?: boolean
  border?: boolean
  activeApiId?: string | null
}>(), {
  timeRangeTab: true,
  border: true
})

const chartInstance = shallowRef<ECharts | null>(null)
const appStore = useAppStore()

const assetTrendParams = ref<{
  days: number
  credentialId: number | string | null
}>({
  days: 7,
  credentialId: props.activeApiId ?? ''
})

const timeRange = ref<'7d' | '30d' | '1m'>('7d')
const cardRef = useTemplateRef<HTMLDivElement>('cardRef')
const { width } = useElementSize(cardRef)

const hideTimeRangeTab = computed<boolean>(() => width.value < 575)

const userStore = useUserStore()

const timeRangeOptions = computed(() => [
  { label: $t('devPortal.near7Days'), value: '7d' as const },
  { label: $t('devPortal.near30Days'), value: '30d' as const }
])

const { data: assetTrendData, loading, send: fetchChartData } = useRequest(() => api_getTradeApiAssetTrend(assetTrendParams.value), {
  initialData: () => [],
  middleware: (context, next) => {
    if (!userStore.isLogin) return
    next()
  }
})

const chartData = computed(() => {
  // snapshotTime是时间戳(13位)，需要转换为MM-DD
  return {
    dates: assetTrendData.value.map((item: any) => dayjs(item.snapshotTime * 1000 / 1000).format('MM-DD')),
    values: assetTrendData.value.map((item: any) => Number(item.totalUsdt))
  }
})

const option = computed<EChartsOption>(() => {
  const { dates, values } = chartData.value
  return {
    backgroundColor: appStore.semanticColor.bg['000'],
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
        fontSize: 12
      }
    },
    yAxis: {
      type: 'value',
      splitLine: { show: true, lineStyle: { color: appStore.semanticColor.border['50'], width: 1, type: 'solid' } },
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: {
        color: appStore.semanticColor.text['500'],
        fontSize: 12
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

// 图表截图：使用 ECharts getDataURL 导出图表并下载
function chartScreenshot() {
  const chart = chartInstance.value
  if (!chart) return
  try {
    const dataUrl = chart.getDataURL({ type: 'png', pixelRatio: 2 })
    const link = document.createElement('a')
    link.download = `token-use-chart-${Date.now()}.png`
    link.href = dataUrl
    link.click()
  } catch (err) {
    console.error('Chart screenshot failed:', err)
  }
}

function handleTimeRangeChange(value: typeof timeRange.value) {
  if (value === '7d') {
    assetTrendParams.value.days = 7
  } else if (value === '30d') {
    assetTrendParams.value.days = 30
  }
  fetchChartData()
}
function handleSelectChange() {
  fetchChartData()
}

function refresh() {
  assetTrendData.value = []
  fetchChartData()
}

watch(timeRange, () => {
  handleTimeRangeChange(timeRange.value)
})
watch(() => props.activeApiId, () => {
  assetTrendParams.value.credentialId = props.activeApiId ?? 0
  fetchChartData()
})

defineExpose({
  refresh,
  download: chartScreenshot
})
</script>

<template>
  <v-card
    ref="cardRef"
    :title="props.title"
    :no-border="!props.border"
    font="text-body-1b"
    :background-color="appStore.semanticColor.bg['000']"
    class="token-use-chart flex flex-col h-full"
  >
    <template #action>
      <div class="flex items-center  gap-16px" :class="props.title ? 'justify-end' : 'justify-start'">
        <template v-if="props.timeRangeTab">
          <template v-if="!hideTimeRangeTab">
            <Tabs v-model="timeRange" :options="timeRangeOptions" />
          </template>
          <template v-else>
            <t-select
              v-model="timeRange"
              class="time-range-select"
              :placeholder="$t('common.select')"
              :options="timeRangeOptions"
              :keys="{ label: 'label', value: 'value' }"
              style="width: 120px;"
              @change="(value) => handleTimeRangeChange(value as typeof timeRange)"
            />
          </template>
        </template>
      </div>
    </template>
    <div class="chart-wrap flex-1">
      <Echarts v-if="assetTrendData.length || loading" :option="option" :style="{ height: props.height ? `${props.height}px` : '228px' }" :watermark="props.watermark" @init="(instance) => chartInstance = instance" />
      <Empty v-else />
    </div>
  </v-card>
</template>

<style scoped lang="less">
.time-range-tab {
  padding: 6px 12px;
  border: 1px solid var(--v-border-200);
  cursor: pointer;
  &.active {
    background-color: var(--v-bg-brand-1);
    color: var(--v-text-000);
  }
}
</style>
