<script setup lang="ts">
import dayjs from 'dayjs'
import SvgIcon from '@/components/SvgIcon'
import Tag from '@/components/Tag'
import { useAppStore } from '@/stores/app'

interface Props {
  realTime?: boolean
  time?: string | number | Date
}

const props = withDefaults(defineProps<Props>(), {})

function formateMiniDate(date?: string | number | Date) {
  if (!date) return '--:--'
  const time = dayjs(Number(date))
  if (time.isSame(dayjs(), 'day')) {
    return time.format('HH:mm')
  } else if (time.isSame(dayjs(), 'year')) {
    return time.format('MM/DD HH:mm')
  } else {
    return time.format('YYYY/MM/DD')
  }
}

const appStore = useAppStore()
</script>

<template>
  <wd-tooltip :content="props.realTime ? $t('common.trackingRoundMessagesTip') : $t('common.trackingHistoryMessagesTip')" :visible-arrow="false">
    <Tag class="tracking-time-tag gap-4px" :class="props.realTime && 'real-time'">
      <SvgIcon
        v-if="props.realTime"
        :color="appStore.semanticColor.icon['brand-1']"
        :fixed-color="false"
        icon="CircleClock"
        size="32"
      />
      <SvgIcon
        v-else
        :color="appStore.semanticColor.icon['600']"
        :fixed-color="false"
        icon="CircleClockSet"
        size="32"
      />
      <span :class="props.realTime && 'color-text-brand-1'">{{ formateMiniDate(props.time) }}</span>
    </Tag>
  </wd-tooltip>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

.tag {
  &.tracking-time-tag {
    color: var(--v-text-600);
    .text-caption-2b();

    &.real-time {
      color: var(--v-text-brand-1);
      background-color: var(--v-alpha-primary);
    }
  }
}
</style>
