<script setup lang="ts">
import dayjs from 'dayjs'
import Tag from '@/components/Tag'

interface Props {
  time?: number | string | Date
  showTime?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  showTime: true
})

const formateTime = computed(() => {
  if (!props.time) return '--:--'
  const time = dayjs(props.time)
  if (time.isSame(dayjs(), 'day')) {
    return time.format('HH:mm')
  } else if (time.isSame(dayjs(), 'year')) {
    return time.format('MM/DD HH:mm')
  } else {
    return time.format('YYYY/MM/DD')
  }
})
</script>

<template>
  <view class="timeline-item">
    <view class="left">
      <view class="left_top">
        <view class="circle" />
      </view>
      <view class="line" />
    </view>
    <view class="right">
      <view v-if="props.showTime" class="flex flex-items-center flex-justify-between">
        <slot name="time">
          <Tag class="time">
            {{ formateTime }}
          </Tag>
        </slot>
        <slot name="actions" />
      </view>
      <slot />
    </view>
  </view>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

.timeline-item {
  display: flex;
  gap: 8rpx;

  .left {
    width: 40rpx;
    display: flex;
    flex-direction: column;
    align-items: center;
    position: relative;
    flex-shrink: 0;

    &_top {
      position: absolute;
      top: 4rpx;
      width: 40rpx;
      height: 40rpx;
      display: flex;
      align-items: center;
      justify-content: center;

      .circle {
        width: 16rpx;
        height: 16rpx;
        border-radius: 50%;
        background: var(--v-bg-brand-1);
      }
    }

    .line {
      margin-top: 16rpx;
      width: 4rpx;
      height: calc(100% - 16rpx);
      background: var(--v-bg-brand-1-light);
    }
  }

  .right {
    flex: 1;

    .time {
      color: var(--v-text-600);
      .text-caption-2b();
    }
  }
}
</style>
