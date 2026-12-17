<script setup lang="ts">
import Tabs from '@/components/Tabs'
import { FadeTransition } from '@/components/Transition'
import OnChainSignalList from './OnChainSignalList.vue'

const options = computed(() => [
  {
    label: $t('common.all'),
    value: 0
  },
  {
    label: $t('common.withdraw'),
    value: 1
  },
  {
    label: $t('common.deposit'),
    value: 2
  }
])

const currentPage = ref(0)
</script>

<template>
  <view class="on-chain">
    <Tabs v-model="currentPage" :options size="small" :font-size-transition="false" />
    <FadeTransition>
      <OnChainSignalList v-if="currentPage === 0" :type="0" />
      <OnChainSignalList v-else-if="currentPage === 1" :type="1" />
      <OnChainSignalList v-else-if="currentPage === 2" :type="2" />
    </FadeTransition>
  </view>
</template>

<style scoped lang="less">
.on-chain {
  padding: 16rpx 32rpx 0;
  height: var(--extra-page-height);
  display: flex;
  flex-direction: column;

  :deep(.on-chain-signal-list) {
    margin-top: 32rpx;
    flex: 1;
    overflow: hidden;
  }
}
</style>
