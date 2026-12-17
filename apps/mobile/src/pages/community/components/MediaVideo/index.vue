<script setup lang="ts">
import DomVideoPlayer from '../DomVideoPlayer/index.vue'

const props = withDefaults(defineProps<{
  source: string
  height?: number
  poster?: string
  videoId?: string
}>(), {
  height: 380
})

const emit = defineEmits<{
  layout: []
}>()

const instance = getCurrentInstance()
const fallbackId = useId().replace(/:/g, '')

const containerId = computed(() => `media-video-${props.videoId || fallbackId}`)
const playerRef = useTemplateRef<InstanceType<typeof DomVideoPlayer>>('player')

const posterUrl = computed(() => {
  if (props.poster) return props.poster
  if (!props.source || props.source.includes('x-oss-process=')) return ''
  return `${props.source}?x-oss-process=video/snapshot,t_0,f_jpg,m_fast`
})
const isAndroidLoading = computed(() => uni.getSystemInfoSync().platform === 'android')
const isIOS = computed(() => uni.getSystemInfoSync().platform === 'ios')

const isPlaying = ref(false)
const isFullscreen = ref(false)

let intersectionObserver: UniApp.IntersectionObserver | null = null
let hidePauseTimer: ReturnType<typeof setTimeout> | null = null
let layoutNotifyTimer: ReturnType<typeof setTimeout> | null = null

function pauseVideo() {
  playerRef.value?.pause()
  isPlaying.value = false
}

function notifyLayout() {
  if (layoutNotifyTimer) clearTimeout(layoutNotifyTimer)
  layoutNotifyTimer = setTimeout(() => {
    layoutNotifyTimer = null
    nextTick(() => emit('layout'))
  }, isIOS.value ? 300 : 0)
}

function onVideoPlay() {
  isPlaying.value = true
  notifyLayout()
}

function onVideoPause() {
  isPlaying.value = false
}

function onFullscreenChange(isFull: boolean) {
  isFullscreen.value = isFull
}

function clearHidePauseTimer() {
  if (!hidePauseTimer) return
  clearTimeout(hidePauseTimer)
  hidePauseTimer = null
}

function schedulePauseWhenHidden() {
  if (isFullscreen.value) return
  clearHidePauseTimer()
  const delay = isIOS.value && isPlaying.value ? 600 : 150
  hidePauseTimer = setTimeout(() => {
    hidePauseTimer = null
    if (isFullscreen.value) return
    pauseVideo()
  }, delay)
}

function setupVisibilityObserver() {
  if (!instance) return
  intersectionObserver?.disconnect()
  intersectionObserver = uni.createIntersectionObserver(instance.proxy as any, {
    thresholds: [0, 0.01]
  })
  intersectionObserver.relativeToViewport()
  intersectionObserver.observe(`#${containerId.value}`, res => {
    if (res.intersectionRatio > 0) {
      clearHidePauseTimer()
      return
    }
    schedulePauseWhenHidden()
  })
}

onMounted(() => {
  nextTick(() => {
    setupVisibilityObserver()
  })
})

onUnmounted(() => {
  clearHidePauseTimer()
  if (layoutNotifyTimer) clearTimeout(layoutNotifyTimer)
  pauseVideo()
  intersectionObserver?.disconnect()
  intersectionObserver = null
})
</script>

<template>
  <view
    :id="containerId"
    class="media-video"
    :style="{ height: `${height}rpx` }"
    @click.stop
  >
    <DomVideoPlayer
      v-if="source"
      :id="videoId || containerId"
      ref="player"
      :src="source"
      :poster="posterUrl"
      :controls="true"
      object-fit="contain"
      :is-loading="isAndroidLoading"
      @durationchange="notifyLayout"
      @canplay="notifyLayout"
      @play="onVideoPlay"
      @pause="onVideoPause"
      @fullscreenchange="onFullscreenChange"
    />
  </view>
</template>

<style scoped lang="less">
.media-video {
  width: 100%;
  overflow: hidden;
  background: var(--v-bg-100);
}
</style>
