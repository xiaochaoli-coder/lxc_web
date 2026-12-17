<script setup lang="ts">
import dayjs from 'dayjs'
import { Message, Tags } from '@/components/AlertMessage'
import { useAppStore } from '@/stores/app'

interface Props {
  message: any
  type: 'risk' | 'alert'
}
const props = defineProps<Props>()
const appStore = useAppStore()
function formateTime(timeStr?: number | string) {
  if (!timeStr) return '--:--'
  const time = dayjs(timeStr)
  if (time.isSame(dayjs(), 'day')) {
    return time.format('HH:mm')
  } else if (time.isSame(dayjs(), 'year')) {
    return time.format('MM/DD HH:mm')
  } else {
    return time.format('YYYY/MM/DD')
  }
}
</script>

<template>
  <view class="card-message flex flex-col gap-16rpx">
    <view class="card-message-header flex items-center justify-between">
      <text class="text-caption-1 color-text-500">
        {{ formateTime(message.updateTime) }}
      </text>
      <v-svg-icon icon="TaillessLineArrowRight1" size="32rpx" :color="appStore.semanticColor.icon['500']" />
    </view>
    <Message
      :data="message"
      :type="type"
      :symbol-click="false"
      :content="false"
    />
    <Tags
      :data="message"
      :type="type"
    />
  </view>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';
:deep(.alert-message) {
  .title {
    color: var(--v-text-700);
    .text-caption-1b();
  }
  .content {
    margin-top: 8rpx;
    color: var(--v-text-500);
    .text-caption-1();
  }
}
</style>
