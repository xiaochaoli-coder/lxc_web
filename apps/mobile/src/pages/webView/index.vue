<script setup lang="ts">
import { useAnalyticsPageTrackingStore } from '@/stores/analyticsPageTracking'

definePage({
  layout: false
})

const src = ref('')

onLoad(options => {
  if (!options) return
  src.value = options.src
})

const { windowWidth, windowHeight } = uni.getSystemInfoSync()
const analyticsPageTrackingStore = useAnalyticsPageTrackingStore()
onShow(() => {
  analyticsPageTrackingStore.routerTracker.track({
    urlPath: `/WebView/${src.value.split('?')[0]}`,
    title: 'WebView'
  })
})
</script>

<template>
  <view class="web-view">
    <web-view
      :style="`width: ${windowWidth}px; height: ${windowHeight}px; z-index: 100;`"
      :fullscreen="false"
      class="web"
      :src="src"
    />
  </view>
</template>

<style scoped lang="less">
.web-view {
  height: 100vh;
  background: #ffffff;
}
</style>
