<script setup lang="ts">
import type { UploadFile, UploadProps } from 'tdesign-vue-next'
import { useAppStore } from '@/stores/app'
import { getPostUploadToken, uploadPostMedia } from '@/utils/oss'
import { useAppToastHook } from '../hooks/useAppToast'

const props = defineProps<{
  loading?: boolean
}>()

const emit = defineEmits<{
  publish: [coverUrl?: string]
  close: []
  coverUploaded: [coverUrl: string]
}>()

const visible = defineModel<boolean>('visible', { default: false })
const appStore = useAppStore()
const toast = useAppToastHook()
const uploadToken = ref<any>()
const coverFiles = ref<Array<UploadFile>>([])

const coverUrl = computed(() => coverFiles.value[0]?.url)
const publishText = computed(() => {
  return coverUrl.value ? $t('community.publish') : $t('community.publishWithoutCover')
})

const imgBeforeUpload: UploadProps['beforeUpload'] = async (file: any) => {
  const isImage = ['image/gif', 'image/png', 'image/jpeg', 'image/jpg'].includes(file.raw!.type)
  if (!isImage) {
    toast.error($t('community.uploadNotSupport'))
    return false
  }
  if (file.raw!.size / 1024 / 1024 > 3) {
    toast.error($t('community.pictureMaxSizeWarn'))
    return false
  }
  uploadToken.value = await getPostUploadToken()
  if (!uploadToken.value) {
    toast.error($t('user.uploadFailedTryAgain'))
    return false
  }
  return true
}

const requestMethod: UploadProps['requestMethod'] = file => {
  return new Promise(resolve => {
    void (async () => {
      try {
        const url = await uploadPostMedia(uploadToken.value, (file as UploadFile).raw!)
        if (url) {
          resolve({
            status: 'success',
            error: '',
            response: { url }
          })
          emit('coverUploaded', url)
          return
        }
        toast.error($t('user.uploadFailedTryAgain'))
        resolve({
          status: 'fail',
          error: $t('user.uploadFailedTryAgain'),
          response: {}
        })
      } catch {
        toast.error($t('user.uploadFailedTryAgain'))
        resolve({
          status: 'fail',
          error: $t('user.uploadFailedTryAgain'),
          response: {}
        })
      }
    })()
  })
}

function handleClose() {
  visible.value = false
  emit('close')
}

function handlePublish() {
  emit('publish', coverUrl.value)
}

function reset() {
  coverFiles.value = []
}

function setCover(coverUrl?: string) {
  if (!coverUrl) {
    coverFiles.value = []
    return
  }
  coverFiles.value = [{
    url: coverUrl,
    status: 'success'
  }]
}

defineExpose({
  reset,
  setCover
})
</script>

<template>
  <Teleport to="body">
    <div v-if="visible" class="app-article-cover-sheet">
      <div class="app-article-cover-sheet__mask" @click="handleClose" />
      <div class="app-article-cover-sheet__panel">
        <header class="app-article-cover-sheet__header">
          <span class="text-body-1b color-text-950">{{ $t('community.addCover') }}</span>
          <button type="button" class="app-article-cover-sheet__close" @click="handleClose">
            <v-svg-icon icon="Close" size="24px" :color="appStore.semanticColor.icon['950']" />
          </button>
        </header>

        <div class="app-article-cover-sheet__body">
          <t-upload
            v-model="coverFiles"
            class="app-article-cover-sheet__upload"
            :before-upload="imgBeforeUpload"
            :request-method="requestMethod"
            accept="image/*"
            theme="custom"
            :max="1"
          >
            <template #default>
              <div class="app-article-cover-sheet__trigger">
                <template v-if="!coverUrl">
                  <v-svg-icon icon="Landscape11" size="24px" :color="appStore.semanticColor.icon['500']" />
                  <span class="text-body-3 color-text-500">{{ $t('community.uploadCover') }}</span>
                </template>
                <t-image
                  v-else
                  :src="coverUrl"
                  fit="cover"
                  class="app-article-cover-sheet__preview"
                />
              </div>
            </template>
          </t-upload>
          <p class="app-article-cover-sheet__tip text-caption-2 color-text-500">
            {{ $t('community.uploadCoverTip') }}
          </p>
        </div>

        <footer class="app-article-cover-sheet__footer">
          <t-button
            theme="primary"
            block
            size="large"
            :loading="props.loading"
            @click="handlePublish"
          >
            {{ publishText }}
          </t-button>
        </footer>
      </div>
    </div>
  </Teleport>
</template>

<style scoped lang="less">
.app-article-cover-sheet {
  position: fixed;
  inset: 0;
  z-index: 10000;
  display: flex;
  align-items: flex-end;

  &__mask {
    position: absolute;
    inset: 0;
    background: var(--v-overlay-950);
  }

  &__panel {
    position: relative;
    width: 100%;
    background: var(--v-bg-000);
    overflow: hidden;
  }

  &__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px;
    border-bottom: 1px solid var(--v-border-200);
  }

  &__close {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    border: none;
    background: transparent;
    cursor: pointer;
  }

  &__body {
    padding: 16px;
  }

  &__upload {
    width: 100%;

    :deep(.t-upload) {
      width: 100%;
    }
    display: flex;
    justify-content: center;
  }

  &__trigger {
    width: 85vw;
    min-height: 200px;
    border: 1px solid var(--v-border-200);
    border-radius: 8px;
    background: var(--v-bg-000);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
    overflow: hidden;
    cursor: pointer;
  }

  &__preview {
    width: 100%;
    min-height: 200px;
    max-height: 375px;
  }

  &__tip {
    margin-top: 12px;
  }

  &__footer {
    padding: 12px 16px 16px;
    border-top: 1px solid var(--v-border-200);
  }
}
</style>
