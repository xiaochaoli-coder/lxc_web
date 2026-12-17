<script setup lang="ts">
import InputThousandth from '@/components/InputThousandth'
import { $t } from '@/utils'

interface Props {
  start: number | string | undefined
  end: number | string | undefined
  min?: number
  max?: number
  separator?: string
  minPlaceholder?: string
  maxPlaceholder?: string
  autoAdjust?: boolean
  inputAttr?: Record<string, any>
}

const props = withDefaults(defineProps<Props>(), {
  min: -Infinity,
  max: Infinity,
  separator: '-',
  autoAdjust: true,
  inputAttr: () => ({})
})

// 手动更新，防止v-model的在输入和validateRange时各触发一次
const emit = defineEmits<{
  (e: 'update:start', value: string | number): void
  (e: 'update:end', value: string | number): void
}>()
const minPlaceholderText = computed(() => props.minPlaceholder || $t('common.minValue'))
const maxPlaceholderText = computed(() => props.maxPlaceholder || $t('common.maxValue'))

const startValue = ref<string | number>(props.start || '')
const endValue = ref<string | number>(props.end || '')

watch(
  () => props.start,
  newVal => {
    startValue.value = newVal || ''
  }
)
watch(
  () => props.end,
  newVal => {
    endValue.value = newVal || ''
  }
)

const lastModified = ref<'start' | 'end' | null>(null)

function toNumber(value: string | number): number {
  if (value === '' || value == null) return Number.NaN
  const num = Number(String(value).replace(/,/g, ''))
  return Number.isNaN(num) ? Number.NaN : num
}

function validateRange() {
  const startNum = toNumber(startValue.value)
  const endNum = toNumber(endValue.value)

  if (Number.isNaN(startNum) || Number.isNaN(endNum)) return

  // 首先确保值在min/max范围内
  const clampedStart = Math.min(Math.max(startNum, props.min), props.max)
  const clampedEnd = Math.min(Math.max(endNum, props.min), props.max)

  // 如果值被clamp了，先更新（也可以使用子组件的clamp，需设置min max属性）
  if (clampedStart !== startNum) startValue.value = String(clampedStart)
  if (clampedEnd !== endNum) endValue.value = String(clampedEnd)

  if (clampedStart > clampedEnd) {
    if (lastModified.value === 'start') {
      endValue.value = String(clampedStart)
    } else if (lastModified.value === 'end') {
      startValue.value = String(clampedEnd)
    } else {
      endValue.value = String(clampedStart)
    }
  }
}

watch(startValue, newVal => {
  lastModified.value = 'start'
  if (props.autoAdjust) validateRange()
  emit('update:start', startValue.value)
})
watch(endValue, newVal => {
  lastModified.value = 'end'
  if (props.autoAdjust) validateRange()
  emit('update:end', endValue.value)
})
</script>

<template>
  <view class="input-number-range">
    <InputThousandth v-model="startValue" v-bind="inputAttr" :placeholder="minPlaceholderText" class="!bg-bg-100" />
    <view class="split">
      {{ separator }}
    </view>
    <InputThousandth v-model="endValue" v-bind="inputAttr" :placeholder="maxPlaceholderText" class="!bg-bg-100" />
  </view>
</template>

<style scoped lang="scss">
.input-number-range {
  display: flex;
  align-items: center;
  gap: 16rpx;

  .split {
    font-weight: 400;
    font-size: 28rpx;
    color: var(--text-color1);
    line-height: 48rpx;
    text-align: center;
  }
}
</style>
