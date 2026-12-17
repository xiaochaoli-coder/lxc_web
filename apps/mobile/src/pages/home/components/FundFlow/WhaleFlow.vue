<script setup lang="tsx">
import WhaleFlowTable from './components/WhaleFlowTable.vue'

const tabs = [
  { title: $t('route.Spot'), key: 0, component: () => <WhaleFlowTable type={1} /> },
  { title: $t('route.Futures'), key: 1, component: <WhaleFlowTable type={2} /> }
]

const renderSet = reactive(new Set())

const currentTab = ref<number>(0)

watchEffect(() => {
  renderSet.add(currentTab.value)
})
</script>

<template>
  <view class="whale-flow">
    <wd-tabs v-model="currentTab" custom-class="tabs" animated slidable="always">
      <wd-tab v-for="item in tabs" :key="item.key" :title="item.title">
        <scroll-view class="h-full" :scroll-y="true">
          <component :is="item.component" v-if="renderSet.has(item.key)" />
        </scroll-view>
      </wd-tab>
    </wd-tabs>
  </view>
</template>

<style scoped lang="less">
.whale-flow {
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
