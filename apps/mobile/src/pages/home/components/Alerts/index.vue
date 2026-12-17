<script setup lang="ts">
import Tabs from '@/components/Tabs'
import { FadeTransition } from '@/components/Transition'
import { useTrackingChildrenPage } from '@/hooks/useChildrenPage'
import { px2rpx } from '@/utils/mobile'
import Navbar from '../Navbar.vue'
import AITracking from './AITracking.vue'
import MyMessage from './MyMessage.vue'
import OnChain from './OnChain.vue'

defineOptions({ name: 'Alerts' })

const { currentPage, options, componentPage } = useTrackingChildrenPage(
  [
    { name: 'AITracking', value: 'AiTracking', component: AITracking },
    { name: 'OnChain', value: 'OnChain', component: OnChain },
    { name: 'MyTracking', value: 'Mine', component: MyMessage }
  ],
  { perPage: '/Alerts' }
)

const navbarHeight = ref(0) // 可能存在安全区

function onNavbarLoad(e: UniNamespace.NodeInfo) {
  navbarHeight.value = px2rpx(e.height!)
}

const styles = computed(() => ({
  paddingTop: `${navbarHeight.value}rpx`
}))
</script>

<template>
  <view class="alerts" :style="styles">
    <Navbar @load="onNavbarLoad">
      <Tabs v-model="currentPage" :options="options" size="large" :font-size-transition="false" />
    </Navbar>
    <FadeTransition>
      <component :is="componentPage" />
    </FadeTransition>
  </view>
</template>

<style scoped lang="less">
.alerts {
  height: calc(100vh - var(--tabbar-height));
}
</style>
