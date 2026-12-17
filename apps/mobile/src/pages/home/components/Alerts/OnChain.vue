<script setup lang="ts">
import OnChainList from './OnChainList.vue'

const tabs = [
  { label: $t('common.all'), type: 0 },
  { label: $t('common.withdraw'), type: 1 },
  { label: $t('common.deposit'), type: 2 }
]

const tab = ref(0)
</script>

<template>
  <view class="on-chain">
    <wd-tabs v-model="tab" custom-class="tabs" animated slidable="always" swipeable>
      <template v-for="(item, index) in tabs" :key="index">
        <wd-tab :title="item.label" :name="item.type">
          <OnChainList :type="item.type" />
        </wd-tab>
      </template>
    </wd-tabs>
  </view>
</template>

<style scoped lang="less">
.on-chain {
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
