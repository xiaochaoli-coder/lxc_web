<script setup lang="ts">
import dayjs from 'dayjs'
import { Message, Tags } from '@/components/AlertMessage'

interface Props {
  data: any
}

const props = defineProps<Props>()

const emit = defineEmits<{
  symbolClick: [any]
  announcementClick: [any]
}>()

function formateShortDate(date: dayjs.ConfigType) {
  const time = dayjs(date)
  if (time.isSame(dayjs(), 'day')) {
    return time.format('HH:mm')
  } else {
    return time.format('MM/DD')
  }
}

function onSymbolClick() {
  emit('symbolClick', props.data)
}

function onAnnouncementClick(data: any) {
  emit('announcementClick', data)
}
</script>

<template>
  <div class="alert-message-content">
    <Message
      :data="JSON.parse(props.data.content)"
      :type="props.data.type === 100 ? 'risk' : 'alert'"
      @symbol-click="onSymbolClick"
      @announcement-click="onAnnouncementClick"
    />
    <t-divider style="margin: 8px 0" />
    <div class="flex flex-items-center flex-justify-between gap-4px">
      <Tags
        :data="JSON.parse(props.data.content)"
        :type="props.data.type === 100 ? 'risk' : 'alert'"
      />
      <div class="flex-shrink-0 text-caption-1 color-text-950">
        {{ formateShortDate(props.data.createTime) }}
      </div>
    </div>
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

.alert-message-content {
  :deep(.alert-message) {
    .title {
      color: var(--v-text-700);
      .text-caption-1b();
    }
    .content {
      margin-top: 4px;
      color: var(--v-text-500);
      .text-caption-1();
    }
  }
}
</style>
