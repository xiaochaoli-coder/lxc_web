<script setup lang="ts">
import type { UploadFile, UploadProps } from 'tdesign-vue-next'
import { MessagePlugin } from 'tdesign-vue-next'
import { useAppStore } from '@/stores/app'
import { getPostUploadToken, uploadPostMedia } from '@/utils/oss'

const emit = defineEmits<{
  update: []
}>()
const appStore = useAppStore()
const imgLimit = ref(3) // 图片大小限制 MB
const uploadToken = ref<any>()
const coverFiles = ref<Array<UploadFile>>([])
const imgBeforeUpload: UploadProps['beforeUpload'] = async (file: any) => {
  const isImage = ['image/gif', 'image/png', 'image/jpeg', 'image/jpg'].includes(file.raw!.type)
  if (!isImage) {
    MessagePlugin.error($t('community.uploadNotSupport'))
    return false
  }
  if (file.raw!.size / 1024 / 1024 > imgLimit.value) {
    MessagePlugin.error(`${$t('community.pictureMaxSizeWarn')}`)
    return false
  }
  uploadToken.value = await getPostUploadToken()
  if (!uploadToken.value) {
    MessagePlugin.error($t('user.uploadFailedTryAgain'))
    return false
  }

  return true
}

const requestMethod: UploadProps['requestMethod'] = file => {
  // eslint-disable-next-line no-async-promise-executor
  return new Promise(async (resolve: any) => {
    try {
      const url = await uploadPostMedia(uploadToken.value, (file as UploadFile).raw!)
      if (url) {
        resolve({
          status: 'success',
          error: '',
          response: {
            url
          }
        })
        emit('update')
      } else {
        MessagePlugin.error($t('user.uploadFailedTryAgain'))
        resolve({
          status: 'fail',
          error: $t('user.uploadFailedTryAgain'),
          response: {}
        })
      }
    } catch (error) {
      MessagePlugin.error($t('user.uploadFailedTryAgain'))
      resolve({
        status: 'fail',
        error: $t('user.uploadFailedTryAgain'),
        response: {}
      })
    }
  })
}

function setCover(file: UploadFile[]) {
  coverFiles.value = file
}
function getCoverUrl(): string | undefined {
  if (coverFiles.value.length === 0) {
    return undefined
  }
  return coverFiles.value[0]?.url
}
function reset() {
  coverFiles.value = []
}
defineExpose({
  setCover,
  getCoverUrl,
  reset
})
</script>

<template>
  <div class="cover-upload-wrapper">
    <p class="text-body-3 color-text-500 mb-12px">
      {{ $t('community.addCover') }}
    </p>
    <t-upload
      v-model="coverFiles"
      :before-upload="imgBeforeUpload"
      :request-method="requestMethod"
      accept="image/*"
      theme="custom"
    >
      <template #default>
        <div class="cover-upload-trigger-preview">
          <div v-if="coverFiles.length === 0" class="cover-upload-trigger-icon w-full h-full flex flex-col items-center justify-center gap-8px">
            <v-svg-icon icon="Add1" size="24px" :fixed-color="false" :color="appStore.semanticColor.icon['950']" />
            <p class="text-caption-2 color-text-500">
              {{ $t('community.uploadCover') }}
            </p>
          </div>
          <div v-else class="cover-upload-preview-img w-full h-full">
            <t-image
              :src="coverFiles[0].url"
              fit="contain"
              position="center"
              style="width: 100%; height: 100%;"
            />
          </div>
        </div>
      </template>
    </t-upload>
    <p class="text-caption-2 color-text-500 mt-12px">
      {{ $t('community.uploadCoverTip') }}
    </p>
  </div>
</template>

<style scoped lang="less">
.cover-upload-wrapper {
  .cover-upload-trigger-preview {
    width: 160px;
    height: 90px;
    padding: 6px;
    border: 1px solid var(--v-border-200);
    cursor: pointer;
  }
}
</style>
