<script setup lang="ts">
import InputRange from '@/components/InputRange'
import Slider from '@/components/Slider'
import { $t } from '@/utils'

interface MarkData {
  label: string
  value: number
}

interface SelectedRange {
  label: string
  value: string
  marks: MarkData[]
}

interface Props {
  minPlaceholder?: string
  maxPlaceholder?: string
  disabled?: boolean
  selectedRanges?: SelectedRange[]
}

interface SliderItem {
  label: string
  value: number
  placeholder?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  selectedRanges: () => [
    // {
    //   label: '1H',
    //   value: 'percentChange1h',
    //   marks: [
    //     { label: '2%', value: 2 },
    //     { label: '3%', value: 3 },
    //     { label: '5%', value: 4 },
    //     { label: '13%', value: 5 },
    //     { label: '23%', value: 6, placeholder: true }
    //   ]
    // }
  ]
})

const DEFAULT_SLIDER_VALUE = [0, 100]

const selectedValue = defineModel<any>('selected')
const startValue = defineModel<any>('start')
const endValue = defineModel<any>('end')
const sliderValue = ref<number[]>(DEFAULT_SLIDER_VALUE)

// 设置slider
const marks = ref({})
const step = ref(1)
const sliderMap = new Map<number, SliderItem>()
let rawSliderData: any[] = []

const isEmpty = (value: any) => value === '' || value === null || value === undefined
const isDisabled = computed(() => {
  return props.selectedRanges && props.selectedRanges.length > 1 && !selectedValue.value
})
const isSliderInvalid = computed(() => isEmpty(startValue.value) && isEmpty(endValue.value))

// select变化
watch(selectedValue, newVal => {
  const marksData = newVal ? props.selectedRanges.find(item => item.value === newVal)!.marks : props.selectedRanges[0].marks
  step.value = getStep(marksData)
  marks.value = getMarks(marksData)
})

function handleSelectChange() {
  startValue.value = undefined
  endValue.value = undefined
  sliderValue.value = DEFAULT_SLIDER_VALUE
}

// slider变化
const sliderRef = useTemplateRef<InstanceType<typeof Slider>>('sliderRef')

function handleSliderInput(val: number | number[]) {
  // console.log('handleSliderInput', val, sliderValue.value)
  if (!Array.isArray(val)) return

  if (isDisabled.value) {
    // MessagePlugin.warning($t('common.pleaseSelectTime'))
    sliderValue.value = DEFAULT_SLIDER_VALUE
    return
  }

  const min = sliderMap.get(val[0])
  const max = sliderMap.get(val[1])
  if (min) startValue.value = min.placeholder ? undefined : min.value
  if (max) endValue.value = max.placeholder ? undefined : max.value
}

function handleSliderChange(val: number | number[]) {
  // console.log('handleSliderChange', val, sliderValue.value)
}

// input变化
watch([startValue, endValue], ([newStartValue, newEndValue]) => {
  if (isDisabled.value) {
    // MessagePlugin.warning($t('common.pleaseSelectTime'))
    sliderValue.value = DEFAULT_SLIDER_VALUE
    startValue.value = undefined
    endValue.value = undefined
    return
  }

  inputStartValue(newStartValue!)
  inputEndValue(newEndValue!)

  marks.value = getMarks(rawSliderData)
})

function inputStartValue(val: number) {
  const nearestKey = findNearestNumber(sliderMap, val, 'left')
  const sliderData = sliderMap.get(nearestKey)
  const placeholder = sliderData?.placeholder

  if (val && val > sliderData!.value && placeholder) {
    sliderValue.value = [100, sliderValue.value[1]]
  } else {
    sliderValue.value = [placeholder ? 0 : nearestKey, sliderValue.value[1]]
  }
}

function inputEndValue(val: number) {
  const nearestKey = findNearestNumber(sliderMap, val, 'right')
  const sliderData = sliderMap.get(nearestKey)
  const placeholder = sliderData?.placeholder

  if (val && val < sliderData!.value && placeholder) {
    sliderValue.value = [sliderValue.value[0], 0]
  } else {
    sliderValue.value = [sliderValue.value[0], placeholder ? 100 : nearestKey]
  }
}

function findNearestNumber(map: Map<number, SliderItem>, target: number, direction = 'left') {
  if (direction === 'left' && isEmpty(target)) return 0
  if (direction === 'right' && isEmpty(target)) return 100

  let closestKey: any = null
  let leftValue = -Infinity
  let rightValue = Infinity

  for (const [key, obj] of map) {
    const objVal = obj.value
    if (objVal === target) {
      closestKey = key
    }

    if (direction === 'left' && objVal <= target && objVal > leftValue) {
      leftValue = objVal
      closestKey = key
    }

    if (direction === 'right' && objVal >= target && objVal < rightValue) {
      rightValue = objVal
      closestKey = key
    }
  }

  if (direction === 'left' && closestKey === null) return 0
  if (direction === 'right' && closestKey === null) return 100

  return closestKey
}

function getStep(marksData: any[]) {
  const step = 100 / (marksData.length - 1)
  return step
}

function getMarks(marksData: any[]) {
  rawSliderData = JSON.parse(JSON.stringify(marksData))

  const step = getStep(marksData)
  const marks: any = {}
  sliderMap.clear()

  marksData.forEach((item, index) => {
    const paragraph = step * index
    const label = item.label
    marks[paragraph] = label
    sliderMap.set(paragraph, item)
  })
  return marks
}

onMounted(() => {
  const marksData = props.selectedRanges[0].marks
  step.value = getStep(marksData)
  marks.value = getMarks(marksData)
})
</script>

<template>
  <div class="range-filter">
    <div class="control-area">
      <t-select
        v-if="selectedRanges.length > 1"
        v-model="selectedValue"
        :placeholder="$t('common.select')"
        :options="selectedRanges"
        :keys="{ label: 'label', value: 'value' }"
        clearable
        class="select"
        @change="handleSelectChange"
      />
      <InputRange
        v-model:start="startValue"
        v-model:end="endValue"
        v-bind="$attrs"
        class="rangeInput"
        :min-placeholder="minPlaceholder || $t('common.from')"
        :max-placeholder="maxPlaceholder || $t('common.to')"
        :disabled="isDisabled"
      />
    </div>
    <div class="mt-16px pb-20px px-10px">
      <Slider
        ref="sliderRef"
        v-model="sliderValue"
        range
        :min="0"
        :max="100"
        :marks="marks"
        :step="step"
        :show-tooltip="false"
        :disabled="isDisabled"
        :class="{ sliderClass: isSliderInvalid }"
        @input="handleSliderInput"
        @change="handleSliderChange"
      />
    </div>
  </div>
</template>

<style lang="less" scoped>
@import '@valulu/style/mixins.uni.less';

.range-filter {
  width: 100%;
  padding-bottom: 10px;

  .control-area {
    display: flex;
    align-items: center;
    gap: 8px;

    .select {
      width: 120px;
      flex-shrink: 0;
    }

    .rangeInput {
      flex: 1;
      min-width: 0;
    }
  }

  .sliderClass {
    &:deep(.slider-bar) {
      background-color: var(--v-bg-200);
    }
    &:deep(.slider-button) {
      border-color: var(--v-bg-200);
    }
  }
}
</style>
