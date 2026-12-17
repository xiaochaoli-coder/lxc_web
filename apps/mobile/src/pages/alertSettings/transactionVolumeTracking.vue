<script setup lang="ts">
import { useAnalyticsPageTrackingStore } from '@/stores/analyticsPageTracking'
import CapitalFlowList from './components/CapitalFlowList.vue'

definePage({
  layout: false
})

const capitalFlowListRef = ref<InstanceType<typeof CapitalFlowList>>()

function handleEditMode() {
  capitalFlowListRef.value?.handleEditMode()
}

const editModeButton = computed(() => {
  return capitalFlowListRef.value?.isEditMode ? $t('common.done') : $t('common.edit')
})

const analyticsPageTrackingStore = useAnalyticsPageTrackingStore()
onShow(() => {
  analyticsPageTrackingStore.routerTracker.track({
    urlPath: '/Me/AlertSettings/TransactionVolumeTracking',
    title: 'TransactionVolumeTracking'
  })
})
</script>

<template>
  <uni-layout name="default" :refresh="false">
    <template #title>
      {{ $t('monitor.transactionVolumeTracking') }}
    </template>
    <template #navbar.options>
      <view @click="handleEditMode">
        {{ editModeButton }}
      </view>
    </template>

    <CapitalFlowList ref="capitalFlowListRef" type="VOLUME" />
  </uni-layout>
</template>

<style lang="scss" scoped></style>
