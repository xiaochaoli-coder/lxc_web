<script setup lang="ts">
import { FadeTransition } from '@/components/Transition'
import { useTrackingChildrenPage } from '@/hooks/useChildrenPage'
import { px2rpx } from '@/utils/mobile'
import Navbar from '../Navbar.vue'
import MainCost from './components/MainCost.vue'
import TokenFlow from './components/TokenFlow.vue'

enum Tab {
  MainCost,
  TokenFlow
}

const { currentPage, options, componentPage } = useTrackingChildrenPage<Tab>([
  { name: 'MainCost', value: Tab.MainCost, component: MainCost },
  { name: 'TokenFlow', value: Tab.TokenFlow, component: TokenFlow }
], {
  perPage: '/OnChain'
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
  <view class="on-chain" :style="styles">
    <Navbar @load="onNavbarLoad">
      <v-tabs v-model="currentPage" :options="options" size="large" />
    </Navbar>
    <FadeTransition>
      <component :is="componentPage" />
    </FadeTransition>
  </view>
</template>

<style lang="scss" scoped></style>
