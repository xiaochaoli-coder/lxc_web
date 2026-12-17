<script setup lang="ts">
/**
 * 预加载 appTvChart 页面，利用 HTTP 缓存减少用户进入 token 详情页时 K 线图的首屏加载时间
 * 仅在 App 端渲染，在首页挂载后延迟启动预加载，避免阻塞首屏
 */
const shouldPreload = ref(false)
const timerRef = ref<ReturnType<typeof setTimeout> | null>(null)
const frameUrl = import.meta.env.VITE_WEB_URL

onMounted(() => {
  try {
    const { uniPlatform } = uni.getSystemInfoSync()
    if (uniPlatform !== 'app') return
    // 启动预加载
    shouldPreload.value = true
  } catch {
    // 非 App 环境或获取失败则跳过
  }
})

onUnmounted(() => {
  if (timerRef.value)
    clearTimeout(timerRef.value)
})
</script>

<template>
  <!-- #ifdef APP-PLUS -->
  <view v-if="shouldPreload" class="tv-chart-preload">
    <iframe
      :src="`${frameUrl}/appTvChart`"
      class="tv-chart-preload__iframe"
      title="TvChart preload"
    />
  </view>
  <!-- #endif -->
</template>

<style scoped lang="less">
.tv-chart-preload {
  position: fixed;
  left: -9999px;
  top: -9999px;
  width: 1px;
  height: 1px;
  overflow: hidden;
  opacity: 0;
  pointer-events: none;
  z-index: -1;

  &__iframe {
    width: 1px;
    height: 1px;
    border: none;
    display: block;
  }
}
</style>
