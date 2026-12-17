<script setup lang="ts">
import type { HistoryMessageType } from '@valulu/api/account'
import Tabs from '@/components/Tabs'
import { FadeTransition } from '@/components/Transition'
import MyTrackingMessageList from './MyTrackingMessageList.vue'

const options = computed(() => [
  {
    label: $t('common.all'),
    value: '' as HistoryMessageType
  },
  {
    label: $t('monitor.priceTracking'),
    value: 'PRICE' as HistoryMessageType
  },
  {
    label: $t('monitor.capitalTracking'),
    value: 'INFLOW' as HistoryMessageType
  },
  {
    label: $t('monitor.volumeTracking'),
    value: 'VOLUME' as HistoryMessageType
  },
  {
    label: $t('monitor.largeTokenTransfer'),
    value: 'CHAIN_COIN' as HistoryMessageType
  },
  {
    label: $t('monitor.largeAddressTransfer'),
    value: 'CHAIN_ADDRESS' as HistoryMessageType
  }
])

const currentPage = ref<HistoryMessageType>('')
</script>

<template>
  <view class="my-tracking">
    <Tabs v-model="currentPage" :options size="small" :font-size-transition="false" />
    <FadeTransition>
      <MyTrackingMessageList v-if="currentPage === ''" type="" />
      <MyTrackingMessageList v-else-if="currentPage === 'PRICE'" type="PRICE" />
      <MyTrackingMessageList v-else-if="currentPage === 'INFLOW'" type="INFLOW" />
      <MyTrackingMessageList v-else-if="currentPage === 'VOLUME'" type="VOLUME" />
      <MyTrackingMessageList v-else-if="currentPage === 'CHAIN_COIN'" type="CHAIN_COIN" />
      <MyTrackingMessageList v-else-if="currentPage === 'CHAIN_ADDRESS'" type="CHAIN_ADDRESS" />
    </FadeTransition>
  </view>
</template>

<style scoped lang="less">
.my-tracking {
  padding: 16rpx 32rpx 0;
  height: var(--extra-page-height);
  display: flex;
  flex-direction: column;

  :deep(.my-tracking-message-list) {
    margin-top: 32rpx;
    flex: 1;
    overflow: hidden;
  }
}
</style>
