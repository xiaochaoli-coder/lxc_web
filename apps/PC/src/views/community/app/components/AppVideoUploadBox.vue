<script setup lang="ts">
import type { UploadFile, UploadProps } from 'tdesign-vue-next'
import { useAppStore } from '@/stores/app'

interface VideoPreviewItem {
  status: 'progress' | 'success' | 'error' | ''
  url: string
  localUrl?: string
  poster?: string
  id: number
}

const props = defineProps<{
  video?: VideoPreviewItem | null
  videoBeforeUpload?: UploadProps['beforeUpload']
  videoRequestMethod?: UploadProps['requestMethod']
  videoUploadDisabled?: boolean
  maxSizeMb?: number
}>()

const emit = defineEmits<{
  remove: [id: number]
  change: [fileList: UploadFile[]]
}>()

const videoFiles = defineModel<Array<UploadFile>>('videoFiles', { default: () => [] })
const appStore = useAppStore()

const displaySrc = computed(() => {
  if (!props.video) return ''
  return props.video.localUrl || props.video.url
})

function onVideoLoadedMetadata(event: Event) {
  const el = event.target as HTMLVideoElement
  if (props.video?.poster || el.currentTime > 0) return
  el.currentTime = 0.01
}
</script>

<template>
  <div class="app-video-upload">
    <template v-if="video">
      <div class="app-video-upload__preview">
        <video
          :key="displaySrc"
          class="app-video-upload__video"
          :src="displaySrc"
          :poster="video.poster"
          controls
          playsinline
          webkit-playsinline
          preload="metadata"
          @loadedmetadata="onVideoLoadedMetadata"
        />
        <div v-if="video.status !== 'success'" class="app-video-upload__loading">
          <t-loading />
        </div>
        <div
          v-else
          class="app-video-upload__remove"
          @click.stop="emit('remove', video.id)"
        >
          <v-svg-icon icon="AddDel1" size="20px" />
        </div>
      </div>
    </template>
    <t-upload
      v-else
      v-model="videoFiles"
      class="app-video-upload__box"
      :before-upload="videoBeforeUpload"
      :request-method="videoRequestMethod"
      accept="video/*"
      theme="custom"
      :max="1"
      :disabled="videoUploadDisabled"
      @change="(fileList) => emit('change', fileList)"
    >
      <template #default>
        <div class="app-video-upload__trigger">
          <v-svg-icon icon="Add1" size="32px" :color="appStore.semanticColor.icon['300']" />
          <span class="text-caption-1 color-text-500">{{ $t('community.uploadVideo') }}</span>
          <span class="text-caption-3 color-text-500">
            {{ $t('community.uploadVideoSizeTip', { size: maxSizeMb ?? 100 }) }}
          </span>
        </div>
      </template>
    </t-upload>
  </div>
</template>

<style scoped lang="less">
.app-video-upload {
  padding: 16px;
  width: 100vw;
  margin: 0 auto;

  &__box,
  &__preview {
    width: 100%;
    min-height: 160px;
    border: 1px solid var(--v-border-200);
    background: var(--v-bg-000);
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__video {
    display: block;
    width: 100%;
    height: 160px;
    object-fit: cover;
    background: var(--v-bg-100);
  }

  &__trigger {
    min-height: 160px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 16px;
    text-align: center;
  }

  &__preview {
    position: relative;
  }

  &__loading {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--v-overlay-950);
    z-index: 10;
  }

  &__remove {
    position: absolute;
    top: 12px;
    right: 12px;
    z-index: 10;
    cursor: pointer;
  }
}
</style>
