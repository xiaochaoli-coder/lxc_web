<script setup lang="ts">
import { useAppStore } from '@/stores/app'
import MediaVideo from '../MediaVideo/MediaVideo.vue'

interface VideoPreviewProps {
  video: Array<{
    status: 'progress' | 'success' | 'error' | ''
    url: string
    id: number
  }>
}
const props = defineProps<VideoPreviewProps>()
const emit = defineEmits<{
  (e: 'remove', id: number): void
}>()
const appStore = useAppStore()
</script>

<template>
  <div class="video-preview-wrapper">
    <template v-if="video.length > 0">
      <MediaVideo :source="video[0].url" width="510px" />
      <div v-if="video[0].status !== 'success'" class="video-preview-loading">
        <t-loading />
      </div>
      <div v-else class="video-preview-close-btn cursor-pointer" @click.stop="emit('remove', video[0].id)">
        <v-svg-icon icon="AddDel1" size="24px" />
      </div>
    </template>
  </div>
</template>

<style scoped lang="less">
.video-preview-wrapper {
  width: 100%;
  position: relative;
  video {
    width: 100%;
  }
  .video-preview-loading {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: var(--v-overlay-950);
    z-index: 10;
  }
  .video-preview-close-btn {
    position: absolute;
    top: 20px;
    right: 18px;
    z-index: 10;
  }
}
</style>
