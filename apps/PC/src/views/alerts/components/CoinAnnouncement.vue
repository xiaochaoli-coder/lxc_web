<script setup lang="ts">
import { api_getExchangeNotice } from '@valulu/api/account'
import { useRequest } from 'alova/client'
import { Timeline, TimelineItem } from '@/components/Timeline'
import { $t, parseI18nString } from '@/utils'
import Card from '@/views/alerts/components/Card.vue'

const { loading, data, send } = useRequest(api_getExchangeNotice, {
  initialData: () => []
})

const CoinAnnouncementDialog = defineAsyncComponent(() => import('./CoinAnnouncementDialog.vue'))
const coinAnnouncementDialogRef = useTemplateRef<InstanceType<typeof CoinAnnouncementDialog>>('coinAnnouncementDialog')

function handleClick(data: any) {
  coinAnnouncementDialogRef.value?.open(data)
}
</script>

<template>
  <Card :title="$t('alerts.coinAnnouncement')" icon="BulletinBoard">
    <Timeline>
      <TimelineItem
        v-for="item in data"
        :key="item.id"
        :show-time="false"
        class="cursor-pointer text-caption-1 color-text-500"
        @click="handleClick(item)"
      >
        {{ parseI18nString(item.title) }}
      </TimelineItem>
    </Timeline>
    <CoinAnnouncementDialog ref="coinAnnouncementDialog" />
  </Card>
</template>

<style scoped lang="less">
@import '@/styles/mixin.less';

.timeline {
  height: 100%;
  overflow-y: auto;
  .scrollbar();
}

:deep(.timeline-item) {
  &:hover {
    color: var(--v-text-brand-1);
  }

  .right {
    margin-bottom: 16px;
  }
}
</style>
