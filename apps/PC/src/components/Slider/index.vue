<script setup lang="ts">
interface MarkItem {
  label?: string
  style?: Record<string, any>
}

type MarksType = Record<string, string | MarkItem>

interface SliderProps {
  modelValue?: number | number[]
  min?: number
  max?: number
  step?: number
  disabled?: boolean
  showTooltip?: boolean
  formatTooltip?: ((value: number) => string | number) | null
  showStops?: boolean
  range?: boolean
  vertical?: boolean
  height?: string
  marks?: MarksType
}

const props = withDefaults(defineProps<SliderProps>(), {
  modelValue: () => 0,
  min: 0,
  max: 100,
  step: 1,
  disabled: false,
  showTooltip: true,
  formatTooltip: null,
  showStops: false,
  range: false,
  vertical: false,
  height: '200px',
  marks: () => ({})
})

const emit = defineEmits<SliderEmits>()

interface SliderEmits {
  'update:modelValue': [value: number | number[]]
  'input': [value: number | number[]]
  'change': [value: number | number[]]
}

const activeIndex = ref(0)
const hoveredIndex = ref(-1)

const currentValue = ref<number | number[]>(props.range ? [props.min, props.min] : props.min)
const tempValue = ref<number | number[]>(props.range ? [props.min, props.min] : props.min)

const dragging = ref(false)

watch(
  () => props.modelValue,
  (newVal: number | number[]) => {
    if (dragging.value) return

    if (props.range) {
      if (Array.isArray(newVal) && newVal.length === 2) {
        currentValue.value = [...newVal]
      }
    } else {
      currentValue.value = newVal
    }
  },
  { immediate: true, deep: true }
)

// 计算百分比
function valueToPercent(val: number) {
  return ((val - props.min) / (props.max - props.min)) * 100
}

// 百分比转值
function percentToValue(percent: number) {
  const val = (percent / 100) * (props.max - props.min) + props.min
  const steps = Math.round(val / props.step)
  return Math.min(props.max, Math.max(props.min, steps * props.step))
}

// 格式化提示文本
function getTooltipText(val: number) {
  if (props.formatTooltip && typeof props.formatTooltip === 'function') {
    return props.formatTooltip(val)
  }
  return val
}

const sliderRef = ref<HTMLElement | null>(null)

// 获取位置百分比
function getPositionPercent(e: MouseEvent) {
  const rect = sliderRef.value?.getBoundingClientRect()

  if (!rect) return 0

  if (props.vertical) {
    const y = e.clientY - rect.top
    return Math.max(0, Math.min(100, ((rect.height - y) / rect.height) * 100))
  } else {
    const x = e.clientX - rect.left
    return Math.max(0, Math.min(100, (x / rect.width) * 100))
  }
}

// 更新值
function updateValue(newValue: number | number[]) {
  if (props.range) {
    emit('update:modelValue', [...(newValue as number[])])
  } else {
    emit('update:modelValue', newValue)
  }
}

function handleMouseMove(e: MouseEvent) {
  if (!dragging.value || props.disabled) return

  e.preventDefault()
  const percent = getPositionPercent(e)
  const newValue = percentToValue(percent)

  if (props.range) {
    const newValues = [...(tempValue.value as number[])]
    newValues[activeIndex.value] = newValue

    // TODO: 左滑块不能超过右滑块，确保范围值的顺序
    // if (activeIndex.value === 0 && newValue > newValues[1]) {
    //   newValues[0] = newValues[1]
    // } else if (activeIndex.value === 1 && newValue < newValues[0]) {
    //   newValues[1] = newValues[0]
    // }

    // 左滑块超过右滑块，交换两者的值与索引
    if (newValues[0] > newValues[1]) {
      ;[newValues[0], newValues[1]] = [newValues[1], newValues[0]]
      activeIndex.value = activeIndex.value === 0 ? 1 : 0
    }

    tempValue.value = newValues

    if ((currentValue.value as number[]).some((value, index) => value !== newValues[index])) {
      currentValue.value = newValues
      updateValue(newValues)
      emit('input', newValues)
    }
  } else {
    tempValue.value = newValue

    if (currentValue.value !== newValue) {
      currentValue.value = newValue
      updateValue(newValue)
      emit('input', newValue)
    }
  }
}

function handleMouseUp() {
  if (!dragging.value) return

  dragging.value = false

  // 拖拽结束后，同步外部在拖动事件中的修改
  if (props.range) {
    currentValue.value = [...(props.modelValue as number[])]
  } else {
    currentValue.value = props.modelValue as number
  }

  emit('change', currentValue.value)

  document.removeEventListener('mousemove', handleMouseMove)
  document.removeEventListener('mouseup', handleMouseUp)
  document.removeEventListener('contextmenu', preventDefault)
  document.body.style.userSelect = ''
}

function preventDefault(e: MouseEvent) {
  e.preventDefault()
}

function handleMouseDown(e: MouseEvent, index = 0) {
  if (props.disabled || props.disabled) return

  e.preventDefault()
  e.stopPropagation()

  dragging.value = true
  activeIndex.value = index
  // 初始化临时值
  tempValue.value = props.range ? [...(currentValue.value as number[])] : currentValue.value

  document.addEventListener('mousemove', handleMouseMove)
  document.addEventListener('mouseup', handleMouseUp)
  document.addEventListener('contextmenu', preventDefault)
  document.body.style.userSelect = 'none'
}

function handleBarClick(e: MouseEvent) {
  if (props.disabled || dragging.value) return

  // 检查是否点击在按钮上
  const target = e.target as HTMLElement
  if (target.closest('.slider-button-wrapper')) return

  const percent = getPositionPercent(e)
  const newValue = percentToValue(percent)

  if (props.range) {
    const newValues = [...(currentValue.value as number[])]
    // 选择最近的滑块
    const diff0 = Math.abs(newValue - newValues[0])
    const diff1 = Math.abs(newValue - newValues[1])
    const index = diff0 < diff1 ? 0 : 1
    newValues[index] = newValue

    // 确保顺序
    if (newValues[0] > newValues[1]) {
      newValues.sort((a, b) => a - b)
    }

    updateValue(newValues)
    emit('input', newValues)
    emit('change', newValues)
  } else {
    updateValue(newValue)
    emit('input', newValue)
    emit('change', newValue)
  }
}

function handleMarkClick(markValue: number) {
  if (props.disabled) return

  if (props.range) {
    const newValues = [...(currentValue.value as number[])]
    const diff0 = Math.abs(markValue - newValues[0])
    const diff1 = Math.abs(markValue - newValues[1])
    const index = diff0 < diff1 ? 0 : 1
    newValues[index] = markValue
    updateValue(newValues)
    emit('input', newValues)
    emit('change', newValues)
  } else {
    updateValue(markValue)
    emit('input', markValue)
    emit('change', markValue)
  }
}

const barStyle = computed(() => {
  if (props.range) {
    // 拖拽过程中使用临时值，否则使用当前值
    const values = (dragging.value ? tempValue.value : currentValue.value) as number[]
    const start = valueToPercent(values[0])
    const end = valueToPercent(values[1])

    if (props.vertical) {
      return {
        height: `${end - start}%`,
        bottom: `${start}%`
      }
    } else {
      return {
        width: `${end - start}%`,
        left: `${start}%`
      }
    }
  } else {
    // 拖拽过程中使用临时值，否则使用当前值
    const value = (dragging.value ? tempValue.value : currentValue.value) as number
    const percent = valueToPercent(value)

    if (props.vertical) {
      return {
        height: `${percent}%`,
        bottom: '0'
      }
    } else {
      return {
        width: `${percent}%`,
        left: '0'
      }
    }
  }
})

const stops = computed(() => {
  if (!props.showStops || props.step <= 0) return []

  const result = []
  for (let i = props.min + props.step; i < props.max; i += props.step) {
    result.push({
      value: i,
      percent: valueToPercent(i)
    })
  }
  return result
})

const markList = computed(() => {
  return Object.keys(props.marks)
    .map(key => {
      const markValue = Number.parseFloat(key)
      if (markValue < props.min || markValue > props.max) return null

      const mark = props.marks[key]
      return {
        value: markValue,
        percent: valueToPercent(markValue),
        label: typeof mark === 'string' ? mark : mark.label,
        style: typeof mark === 'object' ? mark.style : {}
      }
    })
    .filter((item): item is NonNullable<typeof item> => Boolean(item))
})

const buttons = computed(() => {
  if (props.range) {
    // 拖拽过程中使用临时值，否则使用当前值
    const values = (dragging.value ? tempValue.value : currentValue.value) as number[]
    return [
      { value: values[0], index: 0, percent: valueToPercent(values[0]) },
      { value: values[1], index: 1, percent: valueToPercent(values[1]) }
    ]
  } else {
    // 拖拽过程中使用临时值，否则使用当前值
    const value = (dragging.value ? tempValue.value : currentValue.value) as number
    return [{ value, index: 0, percent: valueToPercent(value) }]
  }
})

onBeforeUnmount(() => {
  document.removeEventListener('mousemove', handleMouseMove)
  document.removeEventListener('mouseup', handleMouseUp)
  document.removeEventListener('contextmenu', preventDefault)
})
</script>

<template>
  <div class="slider-container" :class="[{ 'is-vertical': vertical, 'is-disabled': disabled }]">
    <div ref="sliderRef" class="slider" :class="[{ 'is-vertical': vertical }]" :style="vertical ? { height } : {}" @click="handleBarClick">
      <div class="slider-runway">
        <div class="slider-bar" :style="barStyle" />

        <div v-for="stop in stops" :key="stop.value" class="slider-stop" :style="vertical ? { bottom: `${stop.percent}%` } : { left: `${stop.percent}%` }" />

        <div
          v-for="mark in markList"
          :key="mark.value"
          class="slider-mark"
          :style="[vertical ? { bottom: `${mark.percent}%` } : { left: `${mark.percent}%` }, mark.style]"
          @click.stop="handleMarkClick(mark.value)"
        >
          <div class="slider-mark-point" />
          <div class="slider-mark-label">
            {{ mark.label }}
          </div>
        </div>

        <div
          v-for="button in buttons"
          :key="button.index"
          class="slider-button-wrapper"
          :class="[
            {
              dragging: dragging && activeIndex === button.index,
              hover: hoveredIndex === button.index,
            },
          ]"
          :style="vertical ? { bottom: `${button.percent}%` } : { left: `${button.percent}%` }"
          @mousedown="handleMouseDown($event, button.index)"
          @mouseenter="hoveredIndex = button.index"
          @mouseleave="hoveredIndex = -1"
        >
          <div class="slider-tooltip" :class="[{ show: showTooltip && ((dragging && activeIndex === button.index) || hoveredIndex === button.index) }]">
            {{ getTooltipText(button.value) }}
          </div>
          <div class="slider-button" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

.slider-container {
  display: flex;
  align-items: center;
  gap: 16px;
  flex: 1;

  --slider-bar-height: 4px;
}

.slider-container.is-vertical {
  display: inline-block;
  height: 200px;
}

.slider {
  position: relative;
  flex: 1;
  height: var(--slider-height);
  cursor: pointer;
  user-select: none;
}

.slider.is-vertical {
  width: var(--slider-bar-height);
  height: 100%;
  display: inline-block;
}

.slider-runway {
  position: absolute;
  width: 100%;
  height: var(--slider-bar-height);
  background-color: var(--v-bg-200);
  border-radius: 3px;
}

.is-vertical .slider-runway {
  width: var(--slider-bar-height);
  height: 100%;
}

.slider-bar {
  position: absolute;
  height: 100%;
  background-color: var(--v-bg-brand-1);
  border-radius: 3px;
}

.is-vertical .slider-bar {
  width: 100%;
}

.slider-button-wrapper {
  position: absolute;
  z-index: 10;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  top: 50%;
  transform: translate(-50%, -50%);
}

.is-vertical .slider-button-wrapper {
  left: 50%;
  top: auto;
  transform: translate(-50%, 50%);
}

.slider-button {
  width: 16px;
  height: 16px;
  background-color: var(--v-bg-000);
  border: 4px solid var(--v-bg-brand-1);
  border-radius: 50%;
  cursor: grab;
  transition: transform 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.slider-button:hover {
  transform: scale(1.2);
}

.slider-button-wrapper.dragging .slider-button,
.slider-button-wrapper.hover .slider-button {
  cursor: grabbing;
  transform: scale(1.2);
  box-shadow: 0 0 0 5px rgba(64, 158, 255, 0.2);
}

.slider-tooltip {
  position: absolute;
  bottom: 100%;
  left: 50%;
  transform: translateX(-50%);
  margin-bottom: 6px;
  padding: 8px 12px;
  background-color: var(--v-bg-000);
  border: 1px solid var(--v-border-200);
  color: var(--v-text-950);
  font-size: 14px;
  // border-radius: 4px;
  white-space: nowrap;
  pointer-events: none;
  z-index: 20;
  opacity: 0;
  transition: opacity 0.2s;
}

.slider-tooltip.show {
  opacity: 1;
}

.slider-tooltip::after {
  content: '';
  position: absolute;
  top: 100%;
  left: 50%;
  transform: translateX(-50%);
  border: 6px solid transparent;
  border-top-color: var(--v-bg-000);
}

.slider-tooltip::before {
  content: '';
  position: absolute;
  top: 100%;
  left: 50%;
  transform: translateX(-50%);
  border: 7px solid transparent;
  border-top-color: var(--v-border-200);
}

.is-vertical .slider-tooltip {
  bottom: auto;
  left: 100%;
  top: 50%;
  margin-left: 12px;
  margin-bottom: 0;
  transform: translateY(-50%);
}

.is-vertical .slider-tooltip::after {
  top: 50%;
  left: auto;
  right: 100%;
  transform: translateY(-50%);
  border-top-color: transparent;
  border-right-color: var(--v-bg-000);
}

.slider-stop {
  position: absolute;
  width: var(--slider-bar-height);
  height: var(--slider-bar-height);
  background-color: var(--v-bg-000);
  border-radius: 50%;
  transform: translateX(-50%);
  top: 0;
}

.is-vertical .slider-stop {
  transform: translateY(50%);
  left: 0;
  top: auto;
}

.slider-mark {
  position: absolute;
  cursor: pointer;
  transform: translateX(-50%);
  z-index: 5;
  color: var(--v-text-400);
}

.is-vertical .slider-mark {
  transform: translateY(50%);
  left: 20px;
  top: auto;
}

.slider-mark-point {
  width: 2px;
  height: var(--slider-bar-height);
  background-color: var(--v-bg-000);
  // border-radius: 50%;
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
}

.slider-mark-label {
  margin-top: 15px;
  font-size: 14px;
  white-space: nowrap;
}

.is-vertical .slider-mark-label {
  margin-top: 0;
  margin-left: 15px;
}

.is-disabled {
  opacity: 0.5;
  cursor: not-allowed !important;
}

.is-disabled * {
  cursor: not-allowed !important;
}

.vertical-demo {
  display: flex;
  gap: 40px;
  align-items: flex-start;
}
</style>
