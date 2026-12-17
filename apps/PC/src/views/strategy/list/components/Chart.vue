<script setup lang="ts">
import type { StrategyPageSummary } from '@valulu/api/strategy'
import type { ChartTrendPoint } from './chartTrend'
import Watermark from '@/components/Watermark'
import { mergeChartTrend } from './chartTrend'

const props = defineProps<{
  strategy: StrategyPageSummary
}>()

interface ChartPoint {
  nav: string
  x: number
  y: number
}

interface ChartSeriesPaths {
  area: string
  line: string
  point?: ChartPoint
}

const CHART_HEIGHT = 34
const CHART_WIDTH = 100
const VERTICAL_PADDING = 2

const gradientId = `strategy-chart-gradient-${useId()}`

const chartColor = computed(() => {
  const cagr
    = props.strategy.performance?.navKind === 'backtest'
      ? props.strategy.performance?.cagr
      : props.strategy.backtestCagr

  if (cagr === null || cagr === undefined)
    return 'var(--v-text-500)'

  return $b(cagr).gte(0)
    ? 'var(--v-state-success-500)'
    : 'var(--v-state-error-500)'
})

function createLinePath(points: ChartPoint[]) {
  if (points.length < 2)
    return ''

  return points
    .map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`)
    .join(' ')
}

function createSeriesPaths(points: ChartPoint[]): ChartSeriesPaths {
  if (points.length === 1) {
    return {
      area: '',
      line: '',
      point: points[0]
    }
  }

  const line = createLinePath(points)
  return {
    area: line
      ? `${line} L ${points.at(-1)!.x} ${CHART_HEIGHT} L ${points[0].x} ${CHART_HEIGHT} Z`
      : '',
    line
  }
}

function normalizePoints(items: StrategyPageSummary['trend']['backtest']) {
  const points: ChartTrendPoint[] = []

  for (const item of items) {
    const timestamp = Number(item.ts)
    const nav = $b(item.nav)
    const normalizedNav = nav.toNumber()

    if (!Number.isFinite(timestamp) || !nav.isFinite() || !Number.isFinite(normalizedNav))
      continue

    points.push({
      nav: normalizedNav,
      rawNav: item.nav,
      timestamp
    })
  }

  return points.sort((first, second) => first.timestamp - second.timestamp)
}

const chartPaths = computed(() => {
  const trendData = mergeChartTrend(
    normalizePoints(props.strategy.trend.backtest),
    normalizePoints(props.strategy.trend.live)
  )
  const firstPoint = trendData[0]

  if (!firstPoint)
    return null

  let minTimestamp = firstPoint.timestamp
  let maxTimestamp = firstPoint.timestamp
  let minNav = firstPoint.nav
  let maxNav = firstPoint.nav

  for (const item of trendData) {
    minTimestamp = Math.min(minTimestamp, item.timestamp)
    maxTimestamp = Math.max(maxTimestamp, item.timestamp)
    minNav = Math.min(minNav, item.nav)
    maxNav = Math.max(maxNav, item.nav)
  }

  const timestampRange = maxTimestamp - minTimestamp
  const navRange = maxNav - minNav
  const drawableHeight = CHART_HEIGHT - VERTICAL_PADDING * 2

  function createPoints(data: ChartTrendPoint[]) {
    return data.map<ChartPoint>(item => ({
      nav: item.rawNav,
      x: timestampRange === 0
        ? CHART_WIDTH / 2
        : ((item.timestamp - minTimestamp) / timestampRange) * CHART_WIDTH,
      y: navRange === 0
        ? CHART_HEIGHT / 2
        : VERTICAL_PADDING + ((maxNav - item.nav) / navRange) * drawableHeight
    }))
  }

  const trendPoints = createPoints(trendData)

  return createSeriesPaths(trendPoints)
})
</script>

<template>
  <Watermark
    v-if="chartPaths"
    class="strategy-chart"
    :width="224"
  >
    <svg
      class="strategy-chart__svg"
      :style="{ color: chartColor }"
      :viewBox="`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`"
      preserveAspectRatio="none"
      role="img"
      :aria-label="$t('strategy.chartAriaLabel')"
    >
      <defs>
        <linearGradient :id="gradientId" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" :stop-color="chartColor" stop-opacity="0.24" />
          <stop offset="1" :stop-color="chartColor" stop-opacity="0" />
        </linearGradient>
      </defs>

      <path
        v-if="chartPaths.area"
        :d="chartPaths.area"
        :fill="`url(#${gradientId})`"
      />
      <path
        v-if="chartPaths.line"
        class="strategy-chart__line"
        :d="chartPaths.line"
        stroke="currentColor"
      />
      <path
        v-if="chartPaths.point"
        class="strategy-chart__point"
        :d="`M ${chartPaths.point.x} ${chartPaths.point.y} L ${chartPaths.point.x} ${chartPaths.point.y}`"
        stroke="currentColor"
      >
        <title>{{ chartPaths.point.nav }}</title>
      </path>
    </svg>
  </Watermark>
  <div
    v-else
    class="strategy-chart strategy-chart--empty text-caption-3 color-text-500"
    role="status"
  >
    {{ $t('common.noData') }}
  </div>
</template>

<style scoped lang="less">
.strategy-chart {
  display: block;
  width: 100%;
  height: 68px;
  overflow: visible;

  &__svg {
    display: block;
    width: 100%;
    height: 100%;
    overflow: visible;
  }

  &--empty {
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__line {
    fill: none;
    stroke-width: 1.5;
    stroke-linecap: round;
    stroke-linejoin: round;
    vector-effect: non-scaling-stroke;
  }

  &__point {
    fill: none;
    stroke-width: 4;
    stroke-linecap: round;
    vector-effect: non-scaling-stroke;
  }
}
</style>
