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
    urlPath: '/Me/AlertSettings/FundTracking',
    title: 'FundTracking'
  })
})
</script>

<template>
  <uni-layout name="default" :refresh="false">
    <template #title>
      {{ $t('monitor.fundTracking') }}
    </template>
    <template #navbar.options>
      <view @click="handleEditMode">
        {{ editModeButton }}
      </view>
    </template>

    <CapitalFlowList ref="capitalFlowListRef" type="INFLOW" />
  </uni-layout>
</template>

<style lang="scss" scoped></style>
