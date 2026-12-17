<script setup lang="ts">
import type { Time } from '@/components/TimeSelectPopup'
import { api_getTradePageTime } from '@valulu/api/trade'
import { useRequest } from 'alova/client'
import SvgIcon from '@/components/SvgIcon'
import { useWotDialog } from '@/hooks/useWotMessage'
import { useAppStore } from '@/stores/app'
import { filterTimeRanges, formatTime } from '@/utils'

const emit = defineEmits<{
  change: [Array<Time>]
}>()

const appStore = useAppStore()
const dialog = useWotDialog()

const visible = ref(false)
const checkTagKeyList = ref<Array<Time>>([])

const { data: timeList, send } = useRequest(api_getTradePageTime, {
  initialData: () => []
}).onSuccess(res => {
  timeList.value = filterTimeRanges((res.data || []) as Array<Time>, 'D90')
})

const tagOptions = computed(() =>
  [...timeList.value].reverse().map(value => ({
    label: formatTime(value),
    value
  }))
)

const selectedTags = computed(() =>
  checkTagKeyList.value.map(value => ({
    label: formatTime(value),
    value
  }))
)

watchEffect(() => {
  const selected = [...checkTagKeyList.value]
  checkTagKeyList.value = timeList.value.filter(item => selected.includes(item))
})

function open(tagList: Array<Time>) {
  visible.value = true
  checkTagKeyList.value = [...tagList]
  if (!timeList.value.length)
    send()
}

function close() {
  visible.value = false
  setTimeout(() => {
    checkTagKeyList.value = []
  }, 300)
}

function toggleTag(value: Time) {
  if (checkTagKeyList.value.includes(value)) {
    checkTagKeyList.value = checkTagKeyList.value.filter(item => item !== value)
    return
  }
  checkTagKeyList.value = [...checkTagKeyList.value, value]
}

function handleConfirm() {
  if (!checkTagKeyList.value.length) {
    dialog.alert({
      title: $t('common.tips'),
      msg: $t('common.minFieldsRequired', { min: 1 })
    })
    return
  }
  emit('change', [...checkTagKeyList.value])
  close()
}

defineExpose({
  open,
  close
})
</script>

<template>
  <v-popup v-model="visible" class="trade-history-column-dialog" position="bottom" :header="false">
    <view class="p-t-32rpx">
      <view class="p-x-32rpx flex justify-between items-center">
        <text class="text-body-3b color-text-950">
          {{ $t('fundFlow.selectTime') }}
        </text>
        <SvgIcon icon="Delete1" size="48" :color="appStore.semanticColor.icon['950']" @click="close" />
      </view>
      <view class="p-32rpx text-caption-2 color-text-600">
        {{ $t('fundFlow.selectTimeTip') }}
      </view>
      <scroll-view class="column-dialog-scroll px-32rpx" :scroll-y="true">
        <view
          v-for="item in tagOptions"
          :key="item.value"
          class="column-dialog-item flex items-center justify-between"
          @click="toggleTag(item.value)"
        >
          <text class="text-caption-1 color-text-600">
            {{ item.label }}
          </text>
          <wd-checkbox :model-value="checkTagKeyList.includes(item.value)" />
        </view>
      </scroll-view>
      <view v-if="selectedTags.length" class="px-32rpx pb-16rpx flex flex-wrap gap-8rpx">
        <view
          v-for="item in selectedTags"
          :key="item.value"
          class="px-16rpx py-8rpx rounded-8rpx bg-bg-brand-1-light text-caption-2 color-text-brand-1"
        >
          {{ item.label }}
        </view>
      </view>
      <view class="p-32rpx flex gap-16rpx">
        <wd-button class="flex-1" type="info" plain @click="close">
          {{ $t('common.cancel') }}
        </wd-button>
        <wd-button class="flex-1" type="primary" @click="handleConfirm">
          {{ $t('common.confirm') }}
        </wd-button>
      </view>
    </view>
  </v-popup>
</template>

<style scoped lang="less">
.column-dialog-scroll {
  max-height: 640rpx;
}

.column-dialog-item {
  padding: 16rpx 8rpx;
  border-radius: 8rpx;

  &:active {
    background-color: var(--v-bg-100);
  }
}
</style>
