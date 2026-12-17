<script setup lang="ts">
defineOptions({
  name: 'CommunityWebViewShell'
})

defineProps<{
  src: string
}>()

const emit = defineEmits<{
  load: [event: unknown]
  message: [event: unknown]
}>()

const webViewRef = useTemplateRef<{ postMessage: (data: unknown) => boolean, evalJS: (script: string) => boolean }>('webView')

const { windowWidth, windowHeight, safeAreaInsets } = uni.getSystemInfoSync()
const safeAreaTop = computed(() => safeAreaInsets?.top || 0)

const webviewStyles = {
  progress: false
}

defineExpose({
  postMessage(data: unknown) {
    return webViewRef.value?.postMessage(data) ?? false
  },
  evalJS(script: string) {
    return webViewRef.value?.evalJS(script) ?? false
  }
})
</script>

<template>
  <view class="community-web-shell">
    <v-web-view
      ref="webView"
      :src="src"
      :fullscreen="false"
      :webview-styles="webviewStyles"
      :style="`width: ${windowWidth}px; height: ${windowHeight}px; padding-top: ${safeAreaTop}px;`"
      @load="emit('load', $event)"
      @message="emit('message', $event)"
    />
  </view>
</template>

<style scoped lang="less">
.community-web-shell {
  height: 100vh;
  background: #ffffff;
}
</style>
