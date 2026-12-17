<script setup lang="ts">
import type Player from 'video.js/dist/types/player'
import { LocaleType } from '@valulu/enums'
import videojs from 'video.js'
import { useAppStore } from '@/stores/app'
import { BLOCKED_MEDIA_PLACEHOLDER, sanitizeMediaUrl } from '@/utils/communitySecurity'
import { videoLang } from './video'
import 'video.js/dist/video-js.css'

const props = defineProps<{
  source: string
  width?: string
}>()
const appStore = useAppStore()
const video = useTemplateRef<HTMLVideoElement>('video')

const safeSource = computed(() => {
  const url = sanitizeMediaUrl(props.source, 'video')
  return url === BLOCKED_MEDIA_PLACEHOLDER ? '' : url
})

let player: Player | undefined

function ensureLanguages() {
  videojs.addLanguage(LocaleType.ZH_CN, videoLang['zh-CN'])
  videojs.addLanguage(LocaleType.EN_US, videoLang['en-US'])
  videojs.addLanguage(LocaleType.ZH_TW, videoLang['zh-TW'])
  videojs.addLanguage(LocaleType.VI_VN, videoLang['vi-VN'])
}

function disposePlayer() {
  if (!player) return
  player.dispose()
  player = undefined
}

async function setupPlayer(src: string) {
  // v-if 刚变为 true 时需等 DOM 挂载出 <video>
  await nextTick()
  if (!video.value || !safeSource.value || safeSource.value !== src) return

  if (player) {
    player.src({ src, type: 'video/mp4' })
    return
  }

  ensureLanguages()
  player = videojs(video.value, {
    sources: [
      {
        src,
        type: 'video/mp4'
      }
    ],
    width: props.width || '596px',
    height: '316px',
    controls: true,
    translate: true,
    disablePictureInPicture: true,
    language: appStore.locale
  })
}

watch(safeSource, src => {
  if (!src) {
    disposePlayer()
    return
  }
  void setupPlayer(src)
}, { immediate: true })

onUnmounted(() => {
  disposePlayer()
})
</script>

<template>
  <div v-if="safeSource" class="media-video-wrapper" @click.stop>
    <video ref="video" class="media-video video-js" />
  </div>
</template>

<style scoped lang="less">
.media-video-wrapper {
  width: 100%;
  :deep(.video-js) {
    .vjs-picture-in-picture-control {
      display: none !important;
    }
  }
}
</style>
