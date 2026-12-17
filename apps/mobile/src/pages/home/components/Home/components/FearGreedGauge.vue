<script setup lang="ts">
import { useAppStore } from '@/stores/app'

interface Props {
  value: number
}

const props = defineProps<Props>()

const appStore = useAppStore()

/** 375 设计稿：直径 104rpx，半圆高度 52rpx；指针 20rpx，弧宽 12rpx */
const GAUGE_DIAMETER_RPX = 104
const GAUGE_HEIGHT_RPX = GAUGE_DIAMETER_RPX / 2
const AXIS_LINE_WIDTH_RPX = 12

const VIEW_WIDTH = GAUGE_DIAMETER_RPX
const VIEW_HEIGHT = GAUGE_HEIGHT_RPX
const ARC_CENTER_X = VIEW_WIDTH / 2
const ARC_CENTER_Y = VIEW_HEIGHT
const ARC_RADIUS = VIEW_HEIGHT - AXIS_LINE_WIDTH_RPX / 2

const GRADIENT_ID = 'fear-greed-arc-gradient'

function resolveGaugeColor(value: number) {
  const { state } = appStore.semanticColor
  if (value < 25)
    return state.error['500']
  if (value < 50)
    return state.warning['500']
  if (value < 75)
    return state.yellow['500']
  return state.success['500']
}

const arcColors = computed(() => {
  const { state } = appStore.semanticColor
  return {
    error: state.error['500'],
    warning: state.warning['500'],
    yellow: state.yellow['500'],
    success: state.success['500']
  }
})

const displayValue = computed(() => Math.round(Math.min(Math.max(props.value, 0), 100)))

const gaugeColor = computed(() => resolveGaugeColor(displayValue.value))

const arcPath = computed(() => {
  const startX = ARC_CENTER_X - ARC_RADIUS
  const endX = ARC_CENTER_X + ARC_RADIUS
  return `M ${startX} ${ARC_CENTER_Y} A ${ARC_RADIUS} ${ARC_RADIUS} 0 0 1 ${endX} ${ARC_CENTER_Y}`
})

const arcSvgRaw = computed(() => {
  const { error, warning, yellow, success } = arcColors.value
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}"><defs><linearGradient id="${GRADIENT_ID}" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="${error}"/><stop offset="33.33%" stop-color="${warning}"/><stop offset="66.66%" stop-color="${yellow}"/><stop offset="100%" stop-color="${success}"/></linearGradient></defs><path d="${arcPath.value}" fill="none" stroke="url(#${GRADIENT_ID})" stroke-width="${AXIS_LINE_WIDTH_RPX}" stroke-linecap="round"/></svg>`
})

const arcDataUrl = computed(() => `data:image/svg+xml,${encodeURIComponent(arcSvgRaw.value)}`)

const dotPosition = computed(() => {
  const angleDeg = 180 - (displayValue.value / 100) * 180
  const rad = angleDeg * Math.PI / 180
  const distance = GAUGE_HEIGHT_RPX - AXIS_LINE_WIDTH_RPX / 2
  return {
    x: distance * Math.cos(rad),
    y: distance * Math.sin(rad)
  }
})

const dotStyle = computed(() => ({
  left: `calc(50% + ${dotPosition.value.x}rpx)`,
  bottom: `${dotPosition.value.y}rpx`,
  backgroundColor: gaugeColor.value,
  borderColor: appStore.semanticColor.static.white
}))
</script>

<template>
  <view class="fear-greed-gauge">
    <image
      class="fear-greed-gauge__arc"
      :src="arcDataUrl"
      mode="scaleToFill"
    />
    <view class="fear-greed-gauge__dot" :style="dotStyle" />
    <text class="fear-greed-gauge__value" :style="{ color: gaugeColor }">
      {{ displayValue }}
    </text>
  </view>
</template>

<style scoped lang="less">
.fear-greed-gauge {
  position: relative;
  flex-shrink: 0;
  width: 104rpx;
  height: 52rpx;
  overflow: visible;

  &__arc {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    display: block;
    pointer-events: none;
  }

  &__dot {
    position: absolute;
    z-index: 2;
    width: 20rpx;
    height: 20rpx;
    border: 4rpx solid;
    border-radius: 50%;
    box-sizing: border-box;
    box-shadow: var(--wot-card-shadow);
    transform: translate(-50%, 50%);
    pointer-events: none;
  }

  &__value {
    position: absolute;
    z-index: 1;
    left: 0;
    right: 0;
    bottom: 0;
    height: 32rpx;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    font-size: 32rpx;
    font-weight: 600;
    line-height: 32rpx;
    pointer-events: none;
  }
}
</style>
