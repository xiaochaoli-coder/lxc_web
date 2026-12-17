<script setup lang="ts">
import { BLOCKED_MEDIA_PLACEHOLDER, sanitizeMediaUrl } from '@/utils/communitySecurity'

const props = withDefaults(defineProps<{
  source: string
  height?: number
}>(), {
  height: 240
})

const safeSource = computed(() => {
  const url = sanitizeMediaUrl(props.source, 'video')
  return url === BLOCKED_MEDIA_PLACEHOLDER ? '' : url
})
</script>

<template>
  <div v-if="safeSource" class="app-post-media-video" @click.stop>
    <video
      class="app-post-media-video__player"
      :src="safeSource"
      controls
      playsinline
      webkit-playsinline
      preload="metadata"
      :style="{ height: `${props.height}px` }"
    />
  </div>
</template>

<style scoped lang="less">
.app-post-media-video {
  width: 100%;
  overflow: hidden;
  background: var(--v-bg-100);

  &__player {
    display: block;
    width: 100%;
    object-fit: cover;
  }
}
</style>
