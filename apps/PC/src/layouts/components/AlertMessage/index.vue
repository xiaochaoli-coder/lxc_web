<script setup lang="ts">
import { useAlertMessage } from './useAlertMessage.tsx'

const CoinAnnouncementDialog = defineAsyncComponent(() => import('@/views/alerts/components/CoinAnnouncementDialog.vue'))
const coinAnnouncementDialogRef = useTemplateRef<InstanceType<typeof CoinAnnouncementDialog>>('coinAnnouncementDialog')

function onAnnouncementClick(data: any) {
  coinAnnouncementDialogRef.value?.open(data)
}

useAlertMessage(onAnnouncementClick)
</script>

<template>
  <CoinAnnouncementDialog ref="coinAnnouncementDialog" />
</template>

<style lang="less">
.t-notification-list__show {
  top: unset !important;
  bottom: 0 !important;
  max-height: calc(100vh - 64px - 16px - 44px - 8px); // 不会遮挡 header
  z-index: 100 !important;
  // display: flex;
  // flex-direction: column-reverse;
}
</style>
