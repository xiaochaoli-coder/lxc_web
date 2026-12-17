<script setup lang="ts">
import type { UploadFile, UploadProps } from 'tdesign-vue-next'
import { api_update } from '@valulu/api/account'
import { api_uploadImage } from '@valulu/api/file'
import { FileType } from '@valulu/enums'
import { MessagePlugin } from 'tdesign-vue-next'
import { NativeSvgIcon } from '@/components/SvgIcon'
import { useUserStore } from '@/stores/user'
import { $t } from '@/utils'

const userStore = useUserStore()

const visible = ref(false)

const files = ref<UploadFile[]>([])

const imageUrl = computed(() => files.value[0]?.url || userStore.userInfo?.icon)

watch(visible, newVal => {
  if (!newVal) {
    files.value = []
  }
})

const limit = ref(3) // 头像大小限制 MB
const beforeUpload: UploadProps['beforeUpload'] = file => {
  const isImage = file.raw!.type.startsWith('image/')
  if (!isImage) {
    MessagePlugin.error($t('user.uploadedMustBePicture'))
    return false
  }
  if (file.raw!.size / 1024 / 1024 > limit.value) {
    MessagePlugin.error(`${$t('user.pictureMaxSizeWarn')}${limit.value}MB!`)
    return false
  }

  return true
}

const requestMethod: UploadProps['requestMethod'] = file => {
  const formData = new FormData()
  formData.append('fileTypeEnum', FileType.AVATAR)
  formData.append('file', (file as UploadFile).raw!)
  return new Promise(resolve => {
    api_uploadImage(formData)
      .then(res => {
        resolve({
          status: 'success',
          error: '',
          response: {
            url: res
          }
        })
      })
      .catch(() => {
        resolve({
          status: 'fail',
          error: $t('user.uploadFailedTryAgain'),
          response: {}
        })
      })
  })
}

function handleUpdate() {
  api_update({ icon: imageUrl.value })
    .then(() => {
      MessagePlugin.success($t('common.saveSuccess'))
      userStore.getUserInfo()
    })
    .finally(() => {
      visible.value = false
    })
}
</script>

<template>
  <div>
    <div class="flex justify-center items-center gap-4px h-36px bg-bg-50 color-text-400 text-body-3 cursor-pointer" @click="visible = true">
      {{ $t('common.edit') }}
      <NativeSvgIcon icon="PencilSquare" size="20" :fixed-color="false" />
    </div>
    <t-dialog
      v-model:visible="visible"
      :header="$t('common.edit')"
      :cancel-btn="$t('common.cancel')"
      :confirm-btn="$t('common.save')"
      width="420"
      @confirm="handleUpdate"
    >
      <div class="flex justify-between items-center">
        <span class="text-body-3 color-text-950">{{ $t('user.avatar') }}</span>

        <t-upload
          v-model="files"
          :before-upload="beforeUpload"
          :request-method="requestMethod"
          accept="image/*"
          theme="custom"
        >
          <template #default>
            <div class="avatar-wrapper">
              <v-avatar shape="round" size="80px" :image="imageUrl" />
              <div class="mask">
                <div class="mask-icon">
                  <NativeSvgIcon icon="PencilSquare" size="20" :fixed-color="false" />
                </div>
              </div>
            </div>
          </template>
        </t-upload>
      </div>
    </t-dialog>
  </div>
</template>

<style scoped lang="less">
.avatar-wrapper {
  position: relative;
  width: 80px;
  height: 80px;
  cursor: pointer;
  &:hover {
    .mask {
      display: flex;
    }
  }
  .mask {
    display: none;
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: var(--v-overlay-950);
    z-index: 1;
    justify-content: center;
    align-items: center;
    &-icon {
      color: var(--v-icon-static-0);
    }
  }
}
</style>
