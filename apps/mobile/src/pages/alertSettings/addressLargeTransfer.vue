<script setup lang="ts">
import { CustomSignalType } from '@valulu/enums'
import { useAnalyticsPageTrackingStore } from '@/stores/analyticsPageTracking'
import OnChainTrackingList from './components/OnChainTrackingList.vue'

definePage({
  layout: false
})

const onChainTrackingListRef = ref<InstanceType<typeof OnChainTrackingList>>()

function handleEditMode() {
  onChainTrackingListRef.value?.handleEditMode()
}

const editModeButton = computed(() => {
  return onChainTrackingListRef.value?.isEditMode ? $t('common.done') : $t('common.edit')
})

const analyticsPageTrackingStore = useAnalyticsPageTrackingStore()
onShow(() => {
  analyticsPageTrackingStore.routerTracker.track({
    urlPath: '/Me/AlertSettings/AddressLargeTransfer',
    title: 'AddressLargeTransfer'
  })
})
</script>

<template>
  <uni-layout name="default" :refresh="false">
    <template #title>
      {{ $t('monitor.largeAddressTransfer') }}
    </template>
    <template #navbar.options>
      <view @click="handleEditMode">
        {{ editModeButton }}
      </view>
    </template>

    <OnChainTrackingList ref="onChainTrackingListRef" :type="CustomSignalType.ADDRESS" />
  </uni-layout>
</template>

<style lang="scss" scoped></style>
