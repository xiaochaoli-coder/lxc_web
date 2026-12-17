<script setup lang="ts">
import Refresh from '@/components/Refresh'
import { px2rpx } from '@/utils/mobile'
import { getPlatform } from '@/utils/platform'
import Navbar from './components/Navbar.vue'

const props = withDefaults(
  defineProps<{
    refresh: boolean
  }>(),
  {
    refresh: true
  }
)

const navbarHeight = ref(0) // 可能存在安全区，不一定是 <Navbar height="88" /> 中的 88

function onNavbarLoad(e: UniNamespace.NodeInfo) {
  navbarHeight.value = px2rpx(e.height!)
}

const styles = computed(() => ({
  '--navbar-height': `${navbarHeight.value}rpx`
}))

const slots = useSlots()

const navbarSlots = computed(() => {
  const result: Record<string, any> = {}
  Object.keys(slots).forEach(key => {
    if (key.startsWith('navbar.')) {
      result[key.replace('navbar.', '')] = slots[key]
    }
  })
  return result
})

const layoutSlots = computed(() => {
  const result: Record<string, any> = {}
  Object.keys(slots).forEach(key => {
    if (key.startsWith('layout.')) {
      result[key.replace('layout.', '')] = slots[key]
    }
  })
  return result
})

// 兼容旧版
const oldNavbarSlots = computed(() => {
  const result: Record<string, any> = {}
  Object.keys(slots).forEach(key => {
    if (!key.includes('.')) {
      result[key] = slots[key]
    }
  })
  return result
})
</script>

<template>
  <Refresh :refresher-enabled="refresh">
    <view class="default" :class="getPlatform()" :style="styles">
      <slot />

      <!-- TODO：新版需做slot的name处理 -->
      <Navbar height="88" @load="onNavbarLoad">
        <template v-for="(_, key) in navbarSlots" :key="key" #[key]="slotProps">
          <slot :name="`navbar.${key}`" v-bind="slotProps" />
        </template>

        <!-- 兼容旧版 -->
        <template v-for="(_, key) in oldNavbarSlots" :key="key" #[key]="slotProps">
          <slot :name="`${key}`" v-bind="slotProps" />
        </template>
      </Navbar>

      <template v-for="(_, key) in layoutSlots" :key="key">
        <slot :name="`layout.${key}`" />
      </template>
    </view>
  </Refresh>
</template>

<style scoped lang="less">
.default {
  padding-top: var(--navbar-height);

  &.h5 {
    height: 100dvh;
  }
  &.app {
    height: 100vh;
  }
}
</style>
