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
  <div class="timeline-item">
    <div class="left">
      <div class="left_top">
        <div class="circle" />
      </div>
      <div class="line" />
    </div>
    <div class="right">
      <div v-if="props.showTime" class="flex flex-items-center flex-justify-between">
        <slot name="time">
          <Tag class="time">
            {{ formateTime }}
          </Tag>
        </slot>
        <slot name="actions" />
      </div>
      <slot />
    </div>
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

.timeline-item {
  display: flex;
  gap: 4px;

  .left {
    width: 20px;
    display: flex;
    flex-direction: column;
    align-items: center;
    position: relative;
    flex-shrink: 0;

    &_top {
      position: absolute;
      top: 2px;
      width: 20px;
      height: 20px;
      display: flex;
      align-items: center;
      justify-content: center;

      .circle {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: var(--v-bg-brand-1);
      }
    }

    .line {
      margin-top: 8px;
      width: 2px;
      height: calc(100% - 8px);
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
