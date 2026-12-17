<script setup lang="ts">
import { useAnalyticsPageTrackingStore } from '@/stores/analyticsPageTracking'
import AIMonitor from './components/AIMonitor.vue'

definePage({
  layout: false
})

const analyticsPageTrackingStore = useAnalyticsPageTrackingStore()
onShow(() => {
  analyticsPageTrackingStore.routerTracker.track({
    urlPath: '/Me/AlertSettings/AIAlertMonitoring',
    title: 'AIAlertMonitoring'
  })
})
</script>

<template>
  <uni-layout name="default" :refresh="false">
    <template #title>
      {{ $t('monitor.aiAlertMonitoring') }}
    </template>

    <AIMonitor type="funds" />
  </uni-layout>
</template>

<style lang="scss" scoped></style>
