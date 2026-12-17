<script setup lang="ts">
import { useAnalyticsPageTrackingStore } from '@/stores/analyticsPageTracking'
import AIMonitor from './components/AIMonitor.vue'

definePage({
  layout: false
})

const analyticsPageTrackingStore = useAnalyticsPageTrackingStore()
onShow(() => {
  analyticsPageTrackingStore.routerTracker.track({
    urlPath: '/Me/AlertSettings/AIRiskMonitoring',
    title: 'AIRiskMonitoring'
  })
})
</script>

<template>
  <uni-layout name="default" :refresh="false">
    <template #title>
      {{ $t('monitor.aiRiskMonitoring') }}
    </template>

    <AIMonitor type="risk" />
  </uni-layout>
</template>

<style lang="scss" scoped></style>
