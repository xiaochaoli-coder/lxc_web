<script setup lang="tsx">
import { MessageType } from '@valulu/enums'
import AlertMessageList from './AlertMessageList.vue'

const tabs = [
  { title: $t('common.all'), key: MessageType.ALL.toString(), component: () => <AlertMessageList /> },
  { title: $t('route.LongInflowAlert'), key: MessageType.LONG_INFLOW_ALERT.toString(), component: () => <AlertMessageList messageType={MessageType.LONG_INFLOW_ALERT} /> },
  { title: $t('route.Long'), key: MessageType.LONG.toString(), component: () => <AlertMessageList messageType={MessageType.LONG} /> },
  { title: $t('route.Short'), key: MessageType.SHORT.toString(), component: () => <AlertMessageList messageType={MessageType.SHORT} /> }
]

const renderSet = reactive(new Set())

const currentTab = ref<string>(MessageType.ALL.toString())

watchEffect(() => {
  renderSet.add(currentTab.value)
})
</script>

<template>
  <view class="Ai-tracking">
    <wd-tabs v-model="currentTab" custom-class="tabs" animated slidable="always" swipeable>
      <wd-tab v-for="item in tabs" :key="item.key" :title="item.title" :name="item.key">
        <scroll-view class="h-full" :scroll-y="true">
          <component :is="item.component" v-if="renderSet.has(item.key)" />
        </scroll-view>
      </wd-tab>
    </wd-tabs>
  </view>
</template>

<style scoped lang="less">
.Ai-tracking {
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
