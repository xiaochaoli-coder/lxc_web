<script setup lang="ts">
import type { Time } from './types'
import { DefaultSelect, SelectPopup } from '@/components/SelectPopup'
import { $t, formatTime } from '@/utils'

const props = withDefaults(
  defineProps<{
    title?: string
    options?: Array<Time | string> | Array<{ time: Time, value: string | number }>
    multiple?: boolean
    clearable?: boolean
  }>(),
  {
    options: () => []
  }
)

type Value = string | number

const modelValue = defineModel<Value | Array<Value>>()

interface Option {
  label: string
  value: string | number
}

const options = computed<Array<Option>>(() => {
  return props.options.map(item => {
    const time = typeof item === 'string' ? item : item.time
    return {
      label: formatTime(time as Time),
      value: typeof item === 'string' ? item : item.value
    }
  })
})

const currentOption = computed(() => {
  if (!modelValue.value) return props.multiple ? [] : undefined

  if (props.multiple) {
    const values = Array.isArray(modelValue.value) ? modelValue.value : [modelValue.value]
    return options.value.filter(item => values.includes(item.value as string))
  }

  return options.value.find(item => item.value === modelValue.value)
})

const visible = ref(false)
const tempSelectedValues = ref<Array<Value>>([])

watch(visible, newVisible => {
  if (newVisible && props.multiple) {
    tempSelectedValues.value = Array.isArray(modelValue.value) ? [...modelValue.value] : []
  }
})

function isSelected(value: any): boolean {
  if (props.multiple) {
    return tempSelectedValues.value.includes(value)
  }

  return modelValue.value === value
}

function handleSelect(value: any) {
  if (props.multiple) {
    const index = tempSelectedValues.value.indexOf(value)

    if (index > -1) {
      tempSelectedValues.value.splice(index, 1)
    } else {
      tempSelectedValues.value.push(value)
    }
  } else {
    modelValue.value = value
    visible.value = false
  }
}

function handleConfirm() {
  if (props.multiple) {
    modelValue.value = [...tempSelectedValues.value]
    visible.value = false
  }
}

const title = computed(() => props.title || $t('message.timePeriod'))
</script>

<template>
  <SelectPopup v-if="options.length < 5" v-model="modelValue" :options="options" :title="title">
    <template #activator="{ props: popupProps }">
      <slot name="activator" :props="popupProps" :option="currentOption">
        <DefaultSelect v-model="modelValue" :option="currentOption" :clearable="props.clearable" v-bind="popupProps" />
      </slot>
    </template>
  </SelectPopup>

  <v-popup v-else v-model="visible" :title="title">
    <template #activator="{ props: popupProps }">
      <slot name="activator" :props="popupProps" :option="currentOption">
        <DefaultSelect v-model="modelValue" :option="currentOption" :clearable="props.clearable" v-bind="popupProps" />
      </slot>
    </template>
    <view class="grid">
      <view
        v-for="item in options"
        :key="item.value"
        class="item text-caption-1"
        :class="{ active: isSelected(item.value) }"
        @click="handleSelect(item.value)"
      >
        {{ item.label }}
      </view>
    </view>

    <view v-if="props.multiple" class="pt-0 px-32rpx pb-32rpx">
      <wd-button type="primary" size="large" block @click="handleConfirm">
        {{ $t('common.confirm') }}
      </wd-button>
    </view>
  </v-popup>
</template>

<style scoped lang="scss">
.grid {
  padding: 0 32rpx 32rpx;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  row-gap: 24rpx;
  column-gap: 16rpx;
  .item {
    height: 64rpx;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    background-color: var(--v-bg-000);
    text-align: center;
    color: var(--v-text-500);
    border: solid 2rpx var(--v-border-200);
    &.active {
      background-color: var(--v-bg-brand-1-light);
      color: var(--v-text-950);
      border-color: var(--v-border-brand-1);
    }
  }
}
</style>
