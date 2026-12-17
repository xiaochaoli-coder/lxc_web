<script setup lang="ts">
import InputRange from '@/components/InputRange'
import SelectTag from '@/components/SelectTag'
import { useAppStore } from '@/stores/app'

interface Props {
  title?: string
  selectOptions?: any[]
  dateOptions?: any
}

const props = withDefaults(defineProps<Props>(), {
  title: '',
  selectOptions: () => [],
  dateOptions: () => []
})

const appStore = useAppStore()

const startValue = defineModel<number | string | undefined>('start', { default: '' })
const endValue = defineModel<number | string | undefined>('end', { default: '' })

const selectedTag = ref<[string | number, string | number] | undefined>(undefined)
const selectTagRef = ref<InstanceType<typeof SelectTag>>()

watch(startValue, newVal => {
  selectedTag.value = [newVal || '', endValue.value || '']
})
watch(endValue, newVal => {
  selectedTag.value = [startValue.value || '', newVal || '']
})

const selectedValue = defineModel<string>('selected', { default: '' })

watch(selectedValue, newVal => {
  // console.log('selectedValue', newVal)
  if (!newVal) {
    selectedTag.value = undefined
    startValue.value = ''
    endValue.value = ''
  }
})

function onSelect(value: [string | number, string | number]) {
  startValue.value = value[0] || ''
  endValue.value = value[1] || ''
}
</script>

<template>
  <view>
    <v-time-select-popup v-if="dateOptions.length" v-model="selectedValue" :options="dateOptions" class="w-full">
      <template #activator="{ props: popupProps, option }">
        <view class="flex items-center justify-between gap-4rpx p-12rpx border border-solid border-border-200" v-bind="popupProps">
          <view class="flex items-center gap-16rpx h-48rpx">
            <text v-if="!Array.isArray(option) && option?.label" class="text-caption-1b color-text-950">
              {{ option?.label }}
            </text>
            <text v-else class="text-caption-1b color-text-300">
              {{ $t('common.select') }}
            </text>
          </view>
          <view class="flex items-center gap-16rpx">
            <v-svg-icon v-show="selectedValue" icon="Delete1" :color="appStore.semanticColor.icon['300']" size="32rpx" @click.stop="selectedValue = ''" />
            <v-svg-icon icon="TaillessLineArrowDown1" size="32rpx" :color="appStore.semanticColor.icon['300']" />
          </view>
        </view>
      </template>
    </v-time-select-popup>
    <InputRange
      v-model:start="startValue"
      v-model:end="endValue"
      :class="dateOptions.length ? 'mt-24rpx' : ''"
      :auto-adjust="false"
      :separator="$t('common.to')"
    />
    <SelectTag ref="selectTagRef" v-model="selectedTag" :options="selectOptions" class="mt-24rpx" @select="onSelect" />
  </view>
</template>

<style lang="scss" scoped></style>
