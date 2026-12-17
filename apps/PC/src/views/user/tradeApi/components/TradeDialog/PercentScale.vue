<script setup lang="ts">
interface Props {
  marks: number[]
  suffix?: string
  step?: number
  disabled?: boolean
  markPlacement?: 'value' | 'even'
}

const props = withDefaults(defineProps<Props>(), {
  suffix: '%',
  step: 1,
  disabled: false,
  markPlacement: 'value'
})

const emit = defineEmits<{ change: [value: number] }>()

const model = defineModel<number>({ required: true })

const EVEN_MARK_VIRTUAL_STEP = 100

const normalizedMarks = computed(() => [...new Set(
  props.marks
    .map(Number)
    .filter(Number.isFinite)
)].sort((left, right) => left - right))

const minValue = computed(() => normalizedMarks.value[0] ?? 0)
const maxValue = computed(() => normalizedMarks.value[normalizedMarks.value.length - 1] ?? 0)
const evenVirtualMax = computed(() =>
  Math.max(0, (normalizedMarks.value.length - 1) * EVEN_MARK_VIRTUAL_STEP)
)

const fillPercent = computed(() => getPositionPercent(model.value))
const sliderRef = useTemplateRef<HTMLDivElement>('slider')
const dragging = ref(false)
const justDragged = ref(false)

let startClientX = 0
let startVirtualTick = 0
let sliderSize = 1

interface MarkItem {
  value: number
  position: number
  label: string
}

const markList = computed<MarkItem[]>(() => {
  const range = maxValue.value - minValue.value
  const marks = normalizedMarks.value
  const lastIndex = marks.length - 1
  return marks.map((value, index) => ({
    value,
    position: props.markPlacement === 'even'
      ? (!lastIndex ? 0 : (index / lastIndex) * 100)
      : (!range ? 0 : ((value - minValue.value) / range) * 100),
    label: `${value}${props.suffix}`
  }))
})

function getPositionPercent(value: number) {
  if (props.markPlacement === 'even')
    return getEvenPositionPercent(value)

  const range = maxValue.value - minValue.value
  if (!range)
    return 0

  return ((value - minValue.value) / range) * 100
}

function getEvenPositionPercent(value: number) {
  const virtualMax = evenVirtualMax.value
  if (!virtualMax)
    return 0

  return (getEvenVirtualTickFromValue(value) / virtualMax) * 100
}

function getEvenVirtualTickFromValue(value: number) {
  const marks = normalizedMarks.value
  const lastIndex = marks.length - 1
  if (!lastIndex)
    return 0

  if (value <= marks[0])
    return 0

  if (value >= marks[lastIndex])
    return lastIndex * EVEN_MARK_VIRTUAL_STEP

  const segmentIndex = marks.findIndex((mark, index) =>
    index < lastIndex && value >= mark && value <= marks[index + 1]
  )
  if (segmentIndex < 0)
    return 0

  const segmentMin = marks[segmentIndex]
  const segmentMax = marks[segmentIndex + 1]
  const segmentRange = segmentMax - segmentMin
  const segmentRatio = segmentRange ? (value - segmentMin) / segmentRange : 0
  return (segmentIndex + segmentRatio) * EVEN_MARK_VIRTUAL_STEP
}

/** 与 t-slider__mark-text 一致：按刻度 left 定位，首尾避免溢出 */
function getMarkLabelStyle(index: number, total: number, position: number) {
  const isFirst = index === 0
  const isLast = index === total - 1

  return {
    left: `${position}%`,
    transform: isFirst ? 'translateX(0)' : isLast ? 'translateX(-100%)' : 'translateX(-50%)'
  }
}

function clampToStep(value: number) {
  const rangeMin = minValue.value
  const rangeMax = maxValue.value
  const clamped = Math.min(rangeMax, Math.max(rangeMin, value))

  if (!props.step)
    return clamped

  const stepped = Math.round((clamped - rangeMin) / props.step) * props.step + rangeMin
  return Math.min(rangeMax, Math.max(rangeMin, stepped))
}

function getEvenValueFromVirtualTick(virtualTick: number) {
  const marks = normalizedMarks.value
  const lastIndex = marks.length - 1
  if (!lastIndex)
    return minValue.value

  const clampedVirtualTick = Math.min(evenVirtualMax.value, Math.max(0, virtualTick))
  const segmentIndex = Math.min(lastIndex - 1, Math.floor(clampedVirtualTick / EVEN_MARK_VIRTUAL_STEP))
  const segmentRatio = (clampedVirtualTick - segmentIndex * EVEN_MARK_VIRTUAL_STEP) / EVEN_MARK_VIRTUAL_STEP
  const segmentMin = marks[segmentIndex]
  const segmentMax = marks[segmentIndex + 1]

  return segmentMin + (segmentMax - segmentMin) * segmentRatio
}

function getClientX(event: MouseEvent | TouchEvent) {
  if ('touches' in event)
    return event.touches[0]?.clientX ?? event.changedTouches[0]?.clientX ?? startClientX

  return event.clientX
}

function resetSliderSize() {
  const rect = sliderRef.value?.getBoundingClientRect()
  sliderSize = rect?.width || 1
}

function getRatioFromClientX(clientX: number) {
  const rect = sliderRef.value?.getBoundingClientRect()
  if (!rect?.width)
    return 0

  return Math.min(1, Math.max(0, (clientX - rect.left) / rect.width))
}

function getValueFromRatio(ratio: number) {
  if (props.markPlacement === 'even')
    return clampToStep(getEvenValueFromVirtualTick(ratio * evenVirtualMax.value))

  return clampToStep(minValue.value + ratio * (maxValue.value - minValue.value))
}

function getCurrentVirtualTick() {
  return props.markPlacement === 'even'
    ? getEvenVirtualTickFromValue(model.value)
    : model.value
}

function getValueFromVirtualTick(virtualTick: number) {
  if (props.markPlacement === 'even')
    return clampToStep(getEvenValueFromVirtualTick(virtualTick))

  return clampToStep(virtualTick)
}

function updateModel(value: number) {
  model.value = value
  emit('change', value)
}

function handleSelect(value: number) {
  if (props.disabled)
    return

  updateModel(value)
}

function handleRailClick(event: MouseEvent) {
  if (props.disabled)
    return

  if (dragging.value || justDragged.value) {
    justDragged.value = false
    return
  }

  resetSliderSize()
  updateModel(getValueFromRatio(getRatioFromClientX(event.clientX)))
}

function handleDragMove(event: MouseEvent | TouchEvent) {
  if (!dragging.value || props.disabled)
    return

  event.preventDefault()
  const clientX = getClientX(event)
  const virtualMax = props.markPlacement === 'even'
    ? evenVirtualMax.value
    : maxValue.value - minValue.value
  const diffVirtualTick = ((clientX - startClientX) / sliderSize) * virtualMax
  const nextVirtualTick = props.markPlacement === 'even'
    ? startVirtualTick + diffVirtualTick
    : startVirtualTick + diffVirtualTick

  updateModel(getValueFromVirtualTick(nextVirtualTick))
}

function cleanupDragListeners() {
  document.removeEventListener('mousemove', handleDragMove)
  document.removeEventListener('mouseup', handleDragEnd)
  document.removeEventListener('touchmove', handleDragMove)
  document.removeEventListener('touchend', handleDragEnd)
  document.removeEventListener('contextmenu', handleDragEnd)
  document.body.style.userSelect = ''
}

function handleDragEnd() {
  if (!dragging.value)
    return

  dragging.value = false
  justDragged.value = true
  cleanupDragListeners()
  emit('change', model.value)

  window.setTimeout(() => {
    justDragged.value = false
  }, 0)
}

function handleHandleDown(event: MouseEvent | TouchEvent) {
  if (props.disabled)
    return

  event.preventDefault()
  event.stopPropagation()
  resetSliderSize()
  dragging.value = true
  startClientX = getClientX(event)
  startVirtualTick = getCurrentVirtualTick()
  document.body.style.userSelect = 'none'

  document.addEventListener('mousemove', handleDragMove)
  document.addEventListener('mouseup', handleDragEnd)
  document.addEventListener('touchmove', handleDragMove, { passive: false })
  document.addEventListener('touchend', handleDragEnd)
  document.addEventListener('contextmenu', handleDragEnd)
}

onBeforeUnmount(cleanupDragListeners)
</script>

<template>
  <div class="w-full">
    <div
      ref="slider"
      class="relative h-16px touch-none select-none"
      :class="disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'"
      @click="handleRailClick"
    >
      <div class="absolute inset-x-0 top-1/2 h-4px -translate-y-1/2 bg-bg-200" />
      <div
        class="absolute left-0 top-1/2 h-4px -translate-y-1/2 bg-bg-brand-1"
        :style="{ width: `${fillPercent}%` }"
      />
      <div
        v-for="item in markList"
        :key="item.value"
        class="scale-mark-dot pointer-events-none absolute top-1/2 z-1 h-8px w-8px shrink-0 rounded-50% border-2px border-solid bg-bg-000 -translate-x-1/2 -translate-y-1/2"
        :class="item.value <= model ? 'border-border-brand-1' : 'border-bg-200'"
        :style="{ left: `${item.position}%` }"
      />
      <div
        class="scale-handle-wrapper absolute top-1/2 z-3 h-36px w-36px flex items-center justify-center -translate-x-1/2 -translate-y-1/2"
        :style="{ left: `${fillPercent}%` }"
        @mousedown="handleHandleDown"
        @touchstart="handleHandleDown"
      >
        <div class="scale-handle-dot h-16px w-16px shrink-0 rounded-50% border-4px border-solid border-border-brand-1 bg-bg-000" />
      </div>
    </div>
    <div class="scale-marks relative mt-4px h-20px w-full">
      <span
        v-for="(item, index) in markList"
        :key="item.value"
        class="scale-mark-label absolute top-0 whitespace-nowrap text-caption-1 color-text-400"
        :class="item.value <= model && 'scale-mark-label--active'"
        :style="getMarkLabelStyle(index, markList.length, item.position)"
        @click="!disabled && handleSelect(item.value)"
      >
        {{ item.label }}
      </span>
    </div>
  </div>
</template>

<style scoped lang="less">
.scale-handle-wrapper {
  cursor: pointer;
}

.scale-handle-wrapper:active {
  cursor: grabbing;
}

.scale-mark-label {
  cursor: pointer;

  &--active {
    color: var(--v-text-950);
  }
}
</style>
