<script setup lang="ts">
import { FadeTransition } from '@/components/Transition'
import { useTrackingChildrenPage } from '@/hooks/useChildrenPage'
import { px2rpx } from '@/utils/mobile'
import Navbar from '../Navbar.vue'
import Categories from './Categories.vue'
import FMCapRatio from './FMCapRatio.vue'
import WhaleFlow from './WhaleFlow.vue'

const { currentPage, options, componentPage } = useTrackingChildrenPage([
  { name: 'WhaleFlow', value: 'WhaleFlow', component: WhaleFlow },
  { name: 'Categories', value: 'Categories', component: Categories },
  { name: 'FMCapRatio', value: 'FMCapRatio', component: FMCapRatio }
], {
  perPage: '/FundFlow',
  enableLog: true
})

const navbarHeight = ref(0)

function onNavbarLoad(e: UniNamespace.NodeInfo) {
  navbarHeight.value = px2rpx(e.height!)
}

const styles = computed(() => ({
  paddingTop: `${navbarHeight.value}rpx`
}))
</script>

<template>
  <view class="fund-flow" :style="styles">
    <Navbar @load="onNavbarLoad">
      <v-tabs v-model="currentPage" :options="options" size="large" />
    </Navbar>
    <FadeTransition>
      <component :is="componentPage" />
    </FadeTransition>
  </view>
</template>

<style lang="less" scoped>
.fund-flow {
  height: calc(100vh - var(--tabbar-height));
}
</style>
