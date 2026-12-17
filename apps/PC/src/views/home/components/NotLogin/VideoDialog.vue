<script setup lang="ts">
import VideoPlayer from './VideoPlayer.vue'

const visible = ref(false)

function open() {
  visible.value = true
}

function close() {
  visible.value = false
}

const videoSrc = new URL('@/assets/video/home/light/zh-CN.mp4', import.meta.url).href

defineExpose({
  open,
  close
})
</script>

<template>
  <t-dialog
    v-model:visible="visible"
    :header="false"
    :footer="false"
    :close-btn="false"
    width="560"
    @close="close"
  >
    <VideoPlayer :src="videoSrc" width="520" />
  </t-dialog>
</template>

<style scoped lang="less">

</style>
