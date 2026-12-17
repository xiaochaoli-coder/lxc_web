<script setup lang="ts">
import type { Time } from '@/components/TimeSelectPopup'
import { useAppStore } from '@/stores/app'

interface Props {
  selectOptions?: Time[]
  radioOptions?: { text: string, value: string }[]
  selectValue?: any
  radioValue?: string
}

const props = withDefaults(defineProps<Props>(), {
  selectOptions: () => [],
  radioOptions: () => [],
  selectValue: undefined,
  radioValue: undefined
})

const emit = defineEmits(['selectChange', 'radioChange'])

const appStore = useAppStore()

const selectedValue = ref()
const radioedValue = ref()

const currentRadioValue = ref()

const isShowSelect = computed(() => props.selectOptions && props.selectOptions.length > 1)
const isDisableRadio = computed(() => isShowSelect.value && !selectedValue.value)

watch(selectedValue, val => {
  emit('selectChange', val)
})

watch(
  () => props.selectValue,
  (newVal, oldVal) => {
    if (newVal !== oldVal) {
      selectedValue.value = newVal
    }
  },
  { immediate: true }
)
watch(
  () => props.radioValue,
  (newVal, oldVal) => {
    if (newVal !== oldVal) {
      currentRadioValue.value = newVal
    }
  },
  { immediate: true }
)

watch(currentRadioValue, newVal => {
  radioedValue.value = newVal
})

watch(selectedValue, newVal => {
  if (newVal === '' || newVal === undefined) {
    currentRadioValue.value = undefined
  }
  emit('selectChange', newVal)
})

watch(radioedValue, newVal => {
  emit('radioChange', newVal)
})

const toast = useToast()

function handleClickRadio(value: string) {
  if (isDisableRadio.value) {
    toast.warning({
      msg: $t('common.pleaseSelectTime'),
      duration: 1500,
      direction: 'vertical'
    })
    return
  }

  if (value === radioedValue.value) {
    currentRadioValue.value = undefined
  }
}
</script>

<template>
  <view>
    <v-toast />
    <v-time-select-popup v-if="isShowSelect" v-model="selectedValue" :options="selectOptions" class="w-full">
      <template #activator="{ props: popupProps, option }">
        <view class="flex items-center justify-between gap-4rpx p-12rpx border border-solid border-border-200" v-bind="popupProps">
          <view class="flex items-center gap-16rpx h-44rpx">
            <text v-if="!Array.isArray(option) && option?.label" class="text-caption-1b color-text-950">
              {{ option?.label }}
            </text>
            <text v-else class="text-caption-1b color-text-300">
              {{ $t('common.select') }}
            </text>
          </view>
          <view class="flex items-center gap-16rpx">
            <v-svg-icon
              v-show="selectedValue"
              icon="Delete1"
              :color="appStore.semanticColor.icon['300']"
              size="32rpx"
              @click.stop="selectedValue = undefined"
            />
            <v-svg-icon icon="TaillessLineArrowDown1" size="32rpx" :color="appStore.semanticColor.icon['300']" />
          </view>
        </view>
      </template>
    </v-time-select-popup>
    <wd-radio-group
      v-model="currentRadioValue"
      type="dot"
      inline
      class="flex flex-wrap items-center gap-16rpx"
      :class="isShowSelect ? 'mt-24rpx' : ''"
    >
      <wd-radio
        v-for="option in radioOptions"
        :key="option.value"
        :value="option.value"
        :disabled="isDisableRadio"
        @click="handleClickRadio(option.value)"
      >
        {{ option.text }}
      </wd-radio>
    </wd-radio-group>
  </view>
</template>

<style lang="scss" scoped></style>
