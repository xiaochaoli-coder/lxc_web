<script setup lang="tsx">
import type { HistoryMessageType } from '@valulu/api/account'
import MyMessageList from './MyMessageList.vue'

const tabs: Array<{ title: string, type: HistoryMessageType }> = [
  { title: $t('common.all'), type: '' },
  // { title: $t('monitor.aiAlertMonitoring'), type: 'FUNDS' },
  // { title: $t('monitor.aiOpportunityMonitoring'), type: 'CHANCE' },
  // { title: $t('monitor.aiRiskMonitoring'), type: 'RISK' },
  { title: $t('monitor.priceTracking'), type: 'PRICE' },
  { title: $t('monitor.capitalTracking'), type: 'INFLOW' },
  { title: $t('monitor.volumeTracking'), type: 'VOLUME' },
  { title: $t('monitor.largeTokenTransfer'), type: 'CHAIN_COIN' },
  { title: $t('monitor.largeAddressTransfer'), type: 'CHAIN_ADDRESS' }
]

const currentTab = ref(0)
</script>

<template>
  <view class="myMessage">
    <wd-tabs v-model="currentTab" custom-class="tabs" animated slidable="always" swipeable>
      <wd-tab v-for="(item, index) in tabs" :key="item.type" :title="item.title">
        <scroll-view class="h-full" :scroll-y="true">
          <MyMessageList :type="item.type" :active="currentTab === index" />
        </scroll-view>
      </wd-tab>
    </wd-tabs>
  </view>
</template>

<style scoped lang="less">
.myMessage {
  height: 100%;

  .tabs {
    position: fixed;
    top: calc(128rpx + var(--status-bar-height));
    right: 0;
    bottom: 0;
    left: 0;

    :deep(.wd-tabs__container) {
      height: calc(100% - var(--tabs-nav-height));
    }

    :deep(.wd-tab__body) {
      height: 100%;
    }
  }
}
</style>
