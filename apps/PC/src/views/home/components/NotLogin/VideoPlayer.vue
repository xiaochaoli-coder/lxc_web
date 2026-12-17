<script setup lang="ts">
import type Player from 'video.js/dist/types/player'
import videojs from 'video.js'
import SvgIcon from '@/components/SvgIcon'

interface Props {
  width: number | string
  src: string
}

const props = defineProps<Props>()

const videoRef = useTemplateRef<HTMLVideoElement>('video')
let player: Player

const isPaused = ref(false)

onMounted(() => {
  player = videojs(videoRef.value!, {
    width: props.width,
    autoPlay: true,
    muted: true,
    loop: true,
    sources: [
      {
        src: props.src,
        type: 'video/mp4'
      }
    ]
  }, async () => {
    // player.log('onPlayerReady')
    // 播放开始
    player.on('play', () => {
      isPaused.value = false
    })

    // 暂停
    player.on('pause', () => {
      isPaused.value = true
    })
    await player.play()
  })
})

watch(() => props.width, value => {
  player?.width(value)
})

function handlePaused() {
  if (isPaused.value) {
    player.play()
  } else {
    player.pause()
  }
}

onUnmounted(() => {
  player?.dispose()
})
</script>

<template>
  <div class="pos-relative video">
    <video ref="video" class="video-js vjs-valulu-skin" />
    <SvgIcon v-show="isPaused" icon="PlayVideo" size="48" class="pos-absolute right-16px bottom-16px color-text-static-0 control" @click="handlePaused" />
    <SvgIcon v-show="!isPaused" icon="PauseVideo" size="48" class="pos-absolute right-16px bottom-16px color-text-static-0 control" @click="handlePaused" />
  </div>
</template>

<style scoped lang="less">
.video {
  flex-shrink: 0;

  .control {
    //opacity: 0;
    opacity: 0.64;
    transition: opacity 0.3s;
    cursor: pointer;
  }

  //&:hover {
  //  .control {
  //    opacity: 0.64;
  //  }
  //}
}
</style>
