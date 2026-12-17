<script setup lang="ts">
import { MessageType } from '@valulu/enums'
import Tabs from '@/components/Tabs'
import { FadeTransition } from '@/components/Transition'
import AlertMessageList from './AlertMessageList.vue'

const options = computed(() => [
  {
    label: $t('common.all'),
    value: MessageType.ALL.toString()
  },
  {
    label: $t('home.aiTracking.longInflowAlert'),
    value: MessageType.LONG_INFLOW_ALERT.toString()
  },
  {
    label: $t('home.aiTracking.long'),
    value: MessageType.LONG.toString()
  },
  {
    label: $t('home.aiTracking.short'),
    value: MessageType.SHORT.toString()
  }
])

const currentPage = ref(MessageType.ALL.toString())
</script>

<template>
  <view class="AI-tracking">
    <Tabs v-model="currentPage" :options size="small" :font-size-transition="false" />
    <FadeTransition>
      <AlertMessageList v-if="currentPage === MessageType.ALL.toString()" />
      <AlertMessageList v-else-if="currentPage === MessageType.LONG_INFLOW_ALERT.toString()" :message-type="MessageType.LONG_INFLOW_ALERT" />
      <AlertMessageList v-else-if="currentPage === MessageType.LONG.toString()" :message-type="MessageType.LONG" />
      <AlertMessageList v-else-if="currentPage === MessageType.SHORT.toString()" :message-type="MessageType.SHORT" />
    </FadeTransition>
  </view>
</template>

<style scoped lang="less">
.AI-tracking {
  padding: 16rpx 32rpx 0;
  height: var(--extra-page-height);
  display: flex;
  flex-direction: column;

  :deep(.alert-message-list) {
    margin-top: 32rpx;
    flex: 1;
    overflow: hidden;
  }
}
</style>
