<script setup lang="ts">
import type { UploadChangeContext, UploadFile, UploadProps } from 'tdesign-vue-next'
import type { FeedbackMediaPreviewFile } from '../composables/useAppFeedbackMediaUpload'
import { MediaType } from '@valulu/enums'
import ImgPreview from '../../components/PostInput/Img.vue'

const props = defineProps<{
  uploadType: number
  images: FeedbackMediaPreviewFile[]
  video?: FeedbackMediaPreviewFile | null
  max?: number
  imgBeforeUpload?: UploadProps['beforeUpload']
  imgRequestMethod?: UploadProps['requestMethod']
  videoBeforeUpload?: UploadProps['beforeUpload']
  videoRequestMethod?: UploadProps['requestMethod']
  imgUploadDisabled?: boolean
  videoUploadDisabled?: boolean
}>()

const emit = defineEmits<{
  remove: [id: number | string]
  imageChange: [fileList: UploadFile[], context?: UploadChangeContext]
  videoChange: [fileList: UploadFile[]]
}>()

const imgFiles = defineModel<Array<UploadFile>>('imgFiles', { default: () => [] })
const videoFiles = defineModel<Array<UploadFile>>('videoFiles', { default: () => [] })

const isVideoMode = computed(() => props.uploadType === MediaType.VIDEO)
const canAddImage = computed(() => !isVideoMode.value && props.images.length < (props.max ?? 4))

const displayVideoSrc = computed(() => {
  if (!props.video) return ''
  return props.video.localUrl || props.video.url
})
</script>

<template>
  <div v-if="isVideoMode ? video : images.length || canAddImage" class="app-feedback-media-grid">
    <template v-if="isVideoMode && video">
      <div class="app-feedback-media-grid__video">
        <video
          :key="displayVideoSrc"
          class="app-feedback-media-grid__video-player"
          :src="displayVideoSrc"
          :poster="video.poster"
          controls
          playsinline
          webkit-playsinline
          preload="metadata"
        />
        <div v-if="video.status !== 'success'" class="app-feedback-media-grid__loading">
          <t-loading />
        </div>
        <button
          v-else
          type="button"
          class="app-feedback-media-grid__remove"
          @click.stop="emit('remove', video.id)"
        >
          <v-svg-icon icon="AddDel1" size="20px" />
        </button>
      </div>
    </template>

    <template v-else>
      <div
        v-for="img in images"
        :key="img.id"
        class="app-feedback-media-grid__item"
      >
        <ImgPreview
          :img="img.url"
          :status="img.status"
          img-height="100%"
          @remove="emit('remove', img.id)"
        />
      </div>
    </template>
  </div>
</template>

<style scoped lang="less">
.app-feedback-media-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  padding: 0 16px 16px;

  &__item,
  &__add,
  &__video {
    aspect-ratio: 1;
    min-height: 0;
  }

  &__item {
    :deep(.img-preview-wrapper) {
      width: 100%;
      height: 100%;

      .t-image,
      img {
        width: 100%;
        height: 100%;
      }
    }
  }

  &__add {
    :deep(.t-upload) {
      width: 100%;
      height: 100%;
    }
  }

  &__add-btn {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
    background: var(--v-bg-50);
    border: 1px dashed var(--v-border-200);
  }

  &__video {
    grid-column: 1 / -1;
    position: relative;
    aspect-ratio: 16 / 9;
  }

  &__video-player {
    width: 100%;
    height: 100%;
    object-fit: cover;
    background: var(--v-bg-100);
  }

  &__loading {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--v-overlay-950);
  }

  &__remove {
    position: absolute;
    top: 8px;
    right: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    border: none;
    background: transparent;
    cursor: pointer;
  }
}
</style>
