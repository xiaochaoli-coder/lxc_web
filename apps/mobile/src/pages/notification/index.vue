<script setup lang="tsx">
import { $t } from '@/utils'
import System from './components/System.vue'
import Update from './components/Update.vue'
import User from './components/User.vue'

defineOptions({
  name: 'Notification'
})

definePage({
  layout: false
})

const tabs = [
  { title: $t('layout.system'), key: 'System', component: System },
  { title: $t('layout.update'), key: 'Update', component: Update },
  { title: $t('layout.my'), key: 'My', component: User }
]

const renderSet = reactive(new Set())

const currentTab = ref<number | string>(0)

watchEffect(() => {
  renderSet.add(currentTab.value)
})

onLoad(options => {
  if (!options) return
  const { tab } = options
  if (!tabs.map(v => v.key).includes(tab)) return
  currentTab.value = tab
})
</script>

<template>
  <uni-layout name="default">
    <view class="notification">
      <wd-tabs v-model="currentTab" custom-class="tabs" animated slidable="always">
        <wd-tab v-for="item in tabs" :key="item.key" :name="item.key" :title="item.title">
          <scroll-view class="h-full" :scroll-y="true">
            <component :is="item.component" v-if="renderSet.has(item.key)" />
          </scroll-view>
        </wd-tab>
      </wd-tabs>
    </view>
  </uni-layout>
</template>

<style scoped lang="less">
.notification {
  height: 100%;

  .tabs {
    height: 100%;

    :deep(.wd-tabs__container) {
      height: calc(100% - var(--tabs-nav-height));
    }

    :deep(.wd-tab__body) {
      height: 100%;
    }
  }
}
</style>
