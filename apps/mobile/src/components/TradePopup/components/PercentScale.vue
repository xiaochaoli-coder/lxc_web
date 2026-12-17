<script setup lang="ts">
import { getCurrentInstance } from 'vue'

interface Props {
  disabled?: boolean
  marks?: number[]
  suffix?: string
  step?: number
  markPlacement?: 'value' | 'even'
  showMarkLabels?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false,
  marks: () => [0, 25, 50, 75, 100],
  suffix: '%',
  step: 1,
  markPlacement: 'value',
  showMarkLabels: false
})

const model = defineModel<number>({ default: 0 })
const componentInstance = getCurrentInstance()
const componentUid = componentInstance?.uid ?? 0
const railSelector = `#trade-percent-scale-${componentUid}`
const dragging = ref(false)
const railRect = ref<{ left: number, width: number } | null>(null)
let latestDragClientX: number | null = null
const marks = computed(() => [...new Set(props.marks.map(Number).filter(Number.isFinite))].sort((a, b) => a - b))
const minValue = computed(() => marks.value[0] ?? 0)
const maxValue = computed(() => marks.value[marks.value.length - 1] ?? 0)
const virtualMax = computed(() => Math.max(0, marks.value.length - 1) * 100)
const markItems = computed(() => {
  const range = maxValue.value - minValue.value
  const lastIndex = marks.value.length - 1
  return marks.value.map((value, index) => ({
    value,
    position: props.markPlacement === 'even'
      ? (!lastIndex ? 0 : (index / lastIndex) * 100)
      : (!range ? 0 : ((value - minValue.value) / range) * 100),
    label: `${value}${props.suffix}`
  }))
})
const fillPercent = computed(() => getPositionPercent(toFiniteNumber(model.value, minValue.value)))

function toFiniteNumber(value: unknown, fallback: number): number {
  const numericValue = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(numericValue) ? numericValue : fallback
}

function clampToStep(value: number) {
  const clamped = Math.min(maxValue.value, Math.max(minValue.value, value))
  if (!props.step) return clamped
  const stepped = Math.round((clamped - minValue.value) / props.step) * props.step + minValue.value
  return Math.min(maxValue.value, Math.max(minValue.value, stepped))
}

function getEvenVirtualTick(value: number) {
  const lastIndex = marks.value.length - 1
  if (!lastIndex || value <= minValue.value) return 0
  if (value >= maxValue.value) return virtualMax.value

  const index = marks.value.findIndex((mark, itemIndex) =>
    itemIndex < lastIndex && value >= mark && value <= marks.value[itemIndex + 1]
  )
  if (index < 0) return 0

  const start = marks.value[index]
  const end = marks.value[index + 1]
  return (index + (value - start) / (end - start)) * 100
}

function getEvenValue(virtualTick: number) {
  const lastIndex = marks.value.length - 1
  if (!lastIndex) return minValue.value

  const tick = Math.min(virtualMax.value, Math.max(0, virtualTick))
  const index = Math.min(lastIndex - 1, Math.floor(tick / 100))
  const ratio = (tick - index * 100) / 100
  return marks.value[index] + (marks.value[index + 1] - marks.value[index]) * ratio
}

function getPositionPercent(value: number) {
  if (props.markPlacement === 'even')
    return virtualMax.value ? getEvenVirtualTick(value) / virtualMax.value * 100 : 0

  const range = maxValue.value - minValue.value
  return range ? (value - minValue.value) / range * 100 : 0
}

function getValueFromRatio(ratio: number) {
  const normalizedRatio = Math.min(1, Math.max(0, ratio))
  const value = props.markPlacement === 'even'
    ? getEvenValue(normalizedRatio * virtualMax.value)
    : minValue.value + normalizedRatio * (maxValue.value - minValue.value)
  return clampToStep(value)
}

interface TradeTouchPoint {
  clientX?: number
  pageX?: number
}

interface TradePointerEvent {
  clientX?: number
  touches?: TradeTouchPoint[]
  changedTouches?: TradeTouchPoint[]
  detail?: { x?: number }
}

function getClientX(event: TradePointerEvent): number | null {
  const touchPoint = event.touches?.[0] ?? event.changedTouches?.[0]
  const touchX = touchPoint?.clientX ?? touchPoint?.pageX
  const eventX = event.clientX ?? event.detail?.x
  const clientX = touchX ?? eventX
  return typeof clientX === 'number' && Number.isFinite(clientX) ? clientX : null
}

function updateValue(clientX: number) {
  if (props.disabled || !railRect.value?.width) return

  const ratio = (clientX - railRect.value.left) / railRect.value.width
  const nextValue = getValueFromRatio(ratio)
  if (Number.isFinite(nextValue)) {
    model.value = nextValue
  }
}

async function captureRailRect() {
  const node = await new Promise<UniNamespace.NodeInfo | null>(resolve => {
    const query = uni.createSelectorQuery()
    if (componentInstance) query.in(componentInstance)

    query.select(railSelector).boundingClientRect(result => {
      resolve(Array.isArray(result) ? result[0] ?? null : result)
    }).exec()
  })
  if (!node?.width || !Number.isFinite(node.left)) return false

  railRect.value = { left: node.left, width: node.width }
  return true
}

async function handleRailClick(event: TradePointerEvent) {
  if (props.disabled || dragging.value) return

  const clientX = getClientX(event)
  if (clientX === null) return
  if (await captureRailRect()) updateValue(clientX)
}

async function handleDragStart(event: TradePointerEvent) {
  if (props.disabled) return

  const clientX = getClientX(event)
  if (clientX === null) return

  latestDragClientX = clientX
  dragging.value = true
  if (await captureRailRect() && dragging.value && latestDragClientX !== null) {
    updateValue(latestDragClientX)
  }
}

function handleDragMove(event: TradePointerEvent) {
  if (props.disabled || !dragging.value) return

  const clientX = getClientX(event)
  if (clientX !== null) {
    latestDragClientX = clientX
    updateValue(clientX)
  }
}

function handleDragEnd() {
  dragging.value = false
  latestDragClientX = null
}

function getLabelStyle(index: number, total: number, position: number) {
  return {
    left: `${position}%`,
    transform: index === 0 ? 'translateX(0)' : index === total - 1 ? 'translateX(-100%)' : 'translateX(-50%)'
  }
}

function selectMark(mark: number) {
  if (!props.disabled) model.value = mark
}

onBeforeUnmount(handleDragEnd)
</script>

<template>
  <view
    class="trade-percent-scale"
    :class="{ 'trade-percent-scale--disabled': props.disabled, 'trade-percent-scale--with-labels': props.showMarkLabels }"
    @click="handleRailClick"
    @mousedown="handleDragStart"
    @mousemove="handleDragMove"
    @mouseup="handleDragEnd"
    @mouseleave="handleDragEnd"
    @touchstart.stop.prevent="handleDragStart"
    @touchmove.stop.prevent="handleDragMove"
    @touchend="handleDragEnd"
    @touchcancel="handleDragEnd"
  >
    <view :id="`trade-percent-scale-${componentUid}`" class="trade-percent-scale__rail">
      <view class="trade-percent-scale__track" />
      <view class="trade-percent-scale__progress" :style="{ width: `${fillPercent}%` }" />
      <view
        v-for="item in markItems"
        :key="item.value"
        class="trade-percent-scale__mark"
        :class="item.value <= model && 'trade-percent-scale__mark--active'"
        :style="{ left: `${item.position}%` }"
        @click.stop="selectMark(item.value)"
      />
      <view class="trade-percent-scale__handle" :style="{ left: `${fillPercent}%` }" />
    </view>
    <view v-if="props.showMarkLabels" class="trade-percent-scale__labels">
      <view
        v-for="(item, index) in markItems"
        :key="item.value"
        class="trade-percent-scale__label text-caption-3"
        :class="item.value <= model ? 'color-text-950' : 'color-text-400'"
        :style="getLabelStyle(index, markItems.length, item.position)"
        @click.stop="selectMark(item.value)"
      >
        {{ item.label }}
      </view>
    </view>
  </view>
</template>

<style scoped lang="less">
.trade-percent-scale {
  height: 64rpx;
}
.trade-percent-scale__rail {
  position: relative;
  height: 64rpx;
  margin: 0 16rpx;
}
.trade-percent-scale__track,
.trade-percent-scale__progress {
  position: absolute;
  top: 30rpx;
  left: 0;
  height: 4rpx;
}
.trade-percent-scale__track {
  width: 100%;
  background: var(--v-bg-200);
}
.trade-percent-scale__progress {
  background: var(--v-bg-brand-1);
}
.trade-percent-scale__mark,
.trade-percent-scale__handle {
  position: absolute;
  top: 20rpx;
  width: 24rpx;
  height: 24rpx;
  box-sizing: border-box;
  border: 2rpx solid var(--v-bg-200);
  border-radius: 50%;
  background: var(--v-bg-000);
  transform: translateX(-50%);
}
.trade-percent-scale__mark--active,
.trade-percent-scale__handle {
  border-color: var(--v-bg-brand-1);
}
.trade-percent-scale__handle {
  z-index: 1;
  top: 16rpx;
  width: 32rpx;
  height: 32rpx;
  border-width: 4rpx;
}
.trade-percent-scale__labels {
  position: relative;
  height: 40rpx;
  margin: 8rpx 16rpx 0;
}
.trade-percent-scale__label {
  position: absolute;
  top: 0;
  display: block;
  white-space: nowrap;
  line-height: 32rpx;
}
.trade-percent-scale--with-labels {
  height: 112rpx;
}
.trade-percent-scale--disabled {
  opacity: 0.5;
}
</style>
