<script setup lang="ts">
import type { UploadFile, UploadProps } from 'tdesign-vue-next'
import { api_update } from '@valulu/api/account'
import { api_uploadImage } from '@valulu/api/file'
import { FileType } from '@valulu/enums'
import { MessagePlugin } from 'tdesign-vue-next'
import { NativeSvgIcon } from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'

const props = defineProps<{
  userInfo: any
}>()
const emit = defineEmits<{
  (e: 'cancel'): void
  (e: 'save'): void
}>()
const visible = ref<boolean>(false)
const files = ref<UploadFile[]>([])
const bgFiles = ref<UploadFile[]>([])
const userStore = useUserStore()
const appStore = useAppStore()
const imageUrl = computed(() => files.value[0]?.url || props.userInfo?.icon)
const userName = ref<string>('')
const userDesc = ref<string>('')
const userBg = computed(() => bgFiles.value[0]?.url || props.userInfo?.backgroundImage)

function open() {
  visible.value = true
  files.value = []
  userName.value = props.userInfo?.username
  userDesc.value = props.userInfo?.introduction
}

const currentFileType = ref<'avatar' | 'bg'>('avatar')
const limit = ref(3) // 头像大小限制 MB
function beforeUpload(file: UploadFile, type: 'avatar' | 'bg') {
  currentFileType.value = type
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
  formData.append('fileTypeEnum', currentFileType.value === 'avatar' ? FileType.AVATAR : FileType.USER_BG)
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
  if (!userName.value && !userDesc.value) {
    MessagePlugin.warning(userName.value ? $t('community.userDescEmpty') : $t('community.userNameEmpty'))
    return
  }
  api_update({ icon: imageUrl.value, username: userName.value, introduction: userDesc.value, backgroundImage: userBg.value })
    .then(() => {
      MessagePlugin.success($t('common.saveSuccess'))
      emit('save')
      userStore.getUserInfo()
    })
    .finally(() => {
      visible.value = false
    })
}
defineExpose({
  open
})
</script>

<template>
  <t-dialog
    v-model:visible="visible"
    width="420"
    destroy-on-close
    :cancel-btn="$t('community.cancel')"
    :confirm-btn="$t('community.save')"
    :header="$t('community.editPage')"
    @close="emit('cancel')"
    @confirm="handleUpdate"
  >
    <div class="edit-conetnt flex flex-col items-center">
      <div class="user-avatar">
        <t-upload
          v-model="files"
          :before-upload="file => beforeUpload(file, 'avatar')"
          :request-method="requestMethod"
          accept="image/*"
          theme="custom"
        >
          <template #default>
            <div class="avatar-wrapper">
              <v-avatar shape="circle" size="80px" :image="imageUrl" />
              <div class="mask">
                <div class="mask-icon">
                  <NativeSvgIcon icon="PencilSquare" size="20" :fixed-color="false" />
                </div>
              </div>
            </div>
          </template>
        </t-upload>
      </div>
      <div class="user-name w-full mb-24px">
        <p class="text-body-3 color-text-950 mb-8px">
          {{ $t('community.userName') }}
        </p>
        <t-input v-model="userName" clearable :placeholder="$t('community.enterUserName')" :maxlength="50" />
      </div>
      <div class="user-desc w-full">
        <p class="text-body-3 color-text-950 mb-8px">
          {{ $t('community.userDesc') }}
        </p>
        <t-textarea v-model="userDesc" :placeholder="$t('community.enterUserDesc')" :maxlength="100" :autosize="{ minRows: 3 }" />
      </div>
      <div class="user-bg w-full">
        <p class="text-body-3 color-text-950 mb-8px">
          {{ $t('community.userBg') }}
        </p>
        <t-upload v-model="bgFiles" :before-upload="file => beforeUpload(file, 'bg')" :request-method="requestMethod" theme="custom" accept="image/*">
          <template #default>
            <div v-if="userBg" class="user-bg-preview">
              <v-avatar shape="round" size="120px" :image="userBg" />
              <div class="mask">
                <div class="mask-icon mr-12px">
                  <NativeSvgIcon icon="PencilSquare" size="20" :fixed-color="false" />
                </div>
                <div class="delete-mask-icon" @click.stop="bgFiles = []">
                  <NativeSvgIcon icon="Delete2" size="20" :fixed-color="false" />
                </div>
              </div>
            </div>
            <div v-else class="upload-btn">
              <div class="inline-flex flex-col items-center gap-4px">
                <v-svg-icon icon="Add1" size="24" :color="appStore.semanticColor.icon['300']" />
                <div class="text-caption-2 color-text-500">
                  {{ $t('support.uploadTip') }}
                </div>
              </div>
            </div>
          </template>
        </t-upload>
      </div>
    </div>
  </t-dialog>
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
    border-radius: 50%;
    &-icon {
      color: var(--v-icon-static-0);
    }
  }
}
.user-bg-preview {
  position: relative;
  width: 120px;
  height: 120px;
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
.upload-btn {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 120px;
  height: 120px;
  border: solid 1px var(--v-border-200);
  cursor: pointer;
}
</style>
