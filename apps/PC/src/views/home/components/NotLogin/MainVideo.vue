<script setup lang="ts">
import Page from '@/components/Page'
import VideoPlayer from './VideoPlayer.vue'

const videoSrc = new URL('@/assets/video/home/light/zh-CN.mp4', import.meta.url).href
</script>

<template>
  <div class="main-video">
    <Page>
      <VideoPlayer :src="videoSrc" width="560" />
    </Page>
  </div>
</template>

<style scoped lang="less">
.main-video {
  min-height: 600px;
  height: 100vh;

  .page {
    height: 100%;

    :deep(.container) {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
    }
  }
}

//@media screen and (max-width: 1023px) {
//  .main-video {
//    display: unset;
//  }
//}
</style>
