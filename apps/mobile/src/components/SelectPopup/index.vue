<script setup lang="ts">
import type { Size } from '@/components/SelectPopup/types'
import { FORM_KEY } from '@wot-ui/ui/components/wd-form/types'
import { useParent } from '@wot-ui/ui/composables/useParent'
import { computed } from 'vue'
import DefaultSelect from './DefaultSelect.vue'

interface Option {
  label: string
  value: any
}

const props = defineProps<{
  options: Option[]
  title?: string
  clearable?: boolean
  size?: Size
  prop?: string
  zIndex?: number
}>()

const emit = defineEmits<{
  change: [data: any]
  clear: []
}>()

const visible = ref(false)

const modelValue = defineModel<any>()

function handleSelect(option: Option) {
  modelValue.value = option.value
  visible.value = false
  emit('change', option.value)
}

function onClear() {
  emit('change', null)
  emit('clear')
}

const currentOption = computed(() => {
  if (!modelValue.value) return
  return props.options.find(item => item.value === modelValue.value)
})

const { parent: form } = useParent(FORM_KEY)

/**
 * 表单错误提示信息
 */
const errorMessage = computed(() => {
  if (form && props.prop && form.errorMessages && form.errorMessages[props.prop]) {
    return form.errorMessages[props.prop]
  } else {
    return ''
  }
})
</script>

<template>
  <v-popup v-model="visible" :title="title" :z-index="props.zIndex">
    <template #activator="{ props: popupProps }">
      <slot name="activator" :props="popupProps" :option="currentOption">
        <DefaultSelect
          v-model="modelValue"
          :option="currentOption"
          :clearable="props.clearable"
          :size="props.size"
          v-bind="popupProps"
          @clear="onClear"
        />
        <view v-if="errorMessage" class="wd-input__error-message">
          {{ errorMessage }}
        </view>
      </slot>
    </template>
    <template #default>
      <scroll-view class="max-h-[70vh]" :scroll-y="true">
        <view class="p-x-32rpx p-b-32rpx flex flex-col gap-24rpx">
          <view v-for="option in options" :key="option.value" class="h-64rpx flex justify-between items-center" @click="handleSelect(option)">
            <text class="text-caption-1b color-text-500" :class="{ 'color-text-brand-1': option.value === modelValue }">
              {{ option.label }}
            </text>
            <wd-checkbox v-if="option.value === modelValue" :model-value="true" />
          </view>
        </view>
      </scroll-view>
    </template>
  </v-popup>
</template>

<style scoped lang="less">
.wd-input__error-message {
  color: var(--wot-form-item-error-message-color, var(--wot-color-danger, #fa4350));
  font-size: var(--wot-form-item-error-message-font-size, var(--wot-fs-secondary, 12px));
  line-height: var(--wot-form-item-error-message-line-height, 24px);
  text-align: left;
  vertical-align: middle;
}
</style>
