<script setup lang="ts">
import { api_update } from '@valulu/api/account'
import { api_uni_uploadImage } from '@valulu/api/file'
import { FileType } from '@valulu/enums'
import SvgIcon from '@/components/SvgIcon'
import { useWotToast } from '@/hooks/useWotMessage'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'

type ImageSourceType = 'camera' | 'album'

const props = defineProps<{
  userInfo: any
}>()

const emit = defineEmits<{
  save: []
}>()

const visible = defineModel<boolean>({ default: false })

const appStore = useAppStore()
const userStore = useUserStore()
const toast = useWotToast()

const userName = ref('')
const userDesc = ref('')
const avatarUrl = ref('')
const backgroundUrl = ref('')

const sourcePopupVisible = ref(false)
let pendingPickHandler: ((filePath: string) => Promise<void>) | null = null

const sourceActions = computed(() => [
  { value: 'camera' as const, label: $t('support.takePhoto') },
  { value: 'album' as const, label: $t('support.chooseFromAlbum') }
])

const avatarPreview = computed(() => avatarUrl.value || props.userInfo?.icon || '/static/my/avatar.png')
const backgroundPreview = computed(() => backgroundUrl.value || '')

watch(visible, value => {
  if (!value) return
  userName.value = props.userInfo?.username ?? ''
  userDesc.value = props.userInfo?.introduction ?? ''
  avatarUrl.value = props.userInfo?.icon ?? ''
  backgroundUrl.value = props.userInfo?.backgroundImage ?? ''
})

function checkImageFile(file: UniApp.ChooseImageSuccessCallbackResultFile) {
  const isImage = file!.path.endsWith('.jpg') || file!.path.endsWith('.jpeg') || file!.path.endsWith('.png')
  if (!isImage) {
    toast.warning($t('user.uploadedMustBePicture'))
    return false
  }
  if ((file.size ?? 0) / 1024 / 1024 > 3) {
    toast.warning(`${$t('user.pictureMaxSizeWarn')}3MB!`)
    return false
  }
  return true
}

function uploadImage(filePath: string, fileType: FileType) {
  return api_uni_uploadImage({ filePath, fileTypeEnum: fileType }) as Promise<string>
}

function openSourcePicker(onPicked: (filePath: string) => Promise<void>) {
  pendingPickHandler = onPicked
  sourcePopupVisible.value = true
}

function closeSourcePicker() {
  sourcePopupVisible.value = false
  pendingPickHandler = null
}

function chooseImageBySource(sourceType: ImageSourceType) {
  const onPicked = pendingPickHandler
  sourcePopupVisible.value = false
  pendingPickHandler = null
  if (!onPicked) return

  // 等自定义弹窗关闭后再调系统选图，避免层级/动画冲突
  setTimeout(() => {
    uni.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: [sourceType],
      success: async res => {
        const file = Array.isArray(res.tempFiles) ? res.tempFiles[0] : res.tempFiles
        const filePath = res.tempFilePaths?.[0] ?? (file as any)?.path
        if (!file || !filePath || !checkImageFile(file as UniApp.ChooseImageSuccessCallbackResultFile)) return
        try {
          await onPicked(filePath)
        } catch {
          toast.warning($t('user.uploadFailedTryAgain'))
        }
      }
    })
  }, 200)
}

function handleSourceSelect(sourceType: ImageSourceType) {
  chooseImageBySource(sourceType)
}

function chooseAvatar() {
  openSourcePicker(async filePath => {
    avatarUrl.value = await uploadImage(filePath, FileType.AVATAR)
  })
}

function chooseBackground() {
  openSourcePicker(async filePath => {
    backgroundUrl.value = await uploadImage(filePath, FileType.USER_BG)
  })
}

async function handleSave() {
  if (!userName.value.trim()) {
    toast.warning($t('community.userNameEmpty'))
    return
  }
  if (!userDesc.value.trim()) {
    toast.warning($t('community.userDescEmpty'))
    return
  }
  try {
    await api_update({
      icon: avatarPreview.value,
      username: userName.value.trim(),
      introduction: userDesc.value.trim(),
      backgroundImage: backgroundPreview.value
    })
    toast.success($t('common.saveSuccess'))
    await userStore.getUserInfo()
    emit('save')
    visible.value = false
  } catch (error) {
    console.error(error)
  }
}
</script>

<template>
  <v-popup v-model="visible" :title="$t('community.editPage')" position="bottom">
    <view class="person-info-edit">
      <view class="person-info-edit__avatar" @click="chooseAvatar">
        <image class="person-info-edit__avatar-img" :src="avatarPreview" mode="aspectFill" />
        <view class="person-info-edit__avatar-mask">
          <SvgIcon icon="PencilSquare" size="40" :color="appStore.semanticColor.icon['static-0']" />
        </view>
      </view>

      <view class="person-info-edit__field">
        <text class="person-info-edit__label text-body-3 color-text-950">
          {{ $t('community.userName') }}
        </text>
        <wd-input
          v-model="userName"
          clearable
          :maxlength="50"
          :placeholder="$t('community.enterUserName')"
        />
      </view>

      <view class="person-info-edit__field">
        <text class="person-info-edit__label text-body-3 color-text-950">
          {{ $t('community.userDesc') }}
        </text>
        <view class="person-info-edit__user-desc-input">
          <wd-textarea
            v-model="userDesc"
            :maxlength="100"
            show-word-limit
            :placeholder="$t('community.enterUserDesc')"
          />
        </view>
      </view>

      <view class="person-info-edit__field">
        <text class="person-info-edit__label text-body-3 color-text-950">
          {{ $t('community.userBg') }}
        </text>
        <view v-if="backgroundPreview" class="person-info-edit__bg-preview" @click="chooseBackground">
          <image class="person-info-edit__bg-image" :src="backgroundPreview" mode="aspectFill" />
          <view class="person-info-edit__bg-actions">
            <SvgIcon icon="PencilSquare" size="40" :color="appStore.semanticColor.icon['static-0']" />
          </view>
        </view>
        <view v-else class="person-info-edit__bg-upload" @click="chooseBackground">
          <SvgIcon icon="Add1" size="48" :color="appStore.semanticColor.icon['300']" />
          <text class="text-caption-2 color-text-500">
            {{ $t('support.uploadTip') }}
          </text>
        </view>
      </view>
      <view class="person-info-edit__footer">
        <wd-button type="primary" size="large" block @click="handleSave">
          {{ $t('community.save') }}
        </wd-button>
      </view>
    </view>
  </v-popup>

  <v-popup v-model="sourcePopupVisible" :header="false" :z-index="300">
    <view class="person-info-source-popup">
      <view
        v-for="(action, index) in sourceActions"
        :key="action.value"
        class="person-info-source-popup__item text-body-3 color-text-950"
        :class="index < sourceActions.length - 1 && 'person-info-source-popup__item--divider'"
        @click="handleSourceSelect(action.value)"
      >
        {{ action.label }}
      </view>
      <view
        class="person-info-source-popup__item person-info-source-popup__cancel text-body-3b color-text-950"
        @click="closeSourcePicker"
      >
        {{ $t('common.cancel') }}
      </view>
    </view>
  </v-popup>
</template>

<style scoped lang="less">
.person-info-edit {
  padding: 32rpx;
  padding-bottom: calc(175rpx + env(safe-area-inset-bottom));
  background: var(--v-bg-000);
  height: 75vh;
  overflow-y: auto;
  position: relative;

  &__avatar {
    position: relative;
    width: 160rpx;
    height: 160rpx;
    margin: 0 auto 32rpx;
  }

  &__avatar-img {
    width: 160rpx;
    height: 160rpx;
    border-radius: 50%;
    background: var(--v-bg-100);
  }

  &__avatar-mask {
    position: absolute;
    inset: 0;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    background: var(--v-overlay-950);
    display: flex;
  }

  &__field {
    margin-bottom: 24rpx;
  }

  &__label {
    display: block;
    margin-bottom: 8rpx;
  }

  &__bg-preview,
  &__bg-upload {
    position: relative;
    width: 240rpx;
    height: 240rpx;
    overflow: hidden;
  }

  &__bg-upload {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8rpx;
    border: 1px solid var(--v-border-200);
    background: var(--v-bg-50);
  }

  &__bg-image {
    width: 100%;
    height: 100%;
  }

  &__bg-actions {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 24rpx;
    background: var(--v-overlay-950);
  }
  &__footer {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    padding: 32rpx;
    padding-bottom: calc(32rpx + env(safe-area-inset-bottom));
    background: var(--v-bg-000);
  }
  &__user-desc-input {
    border: 1px solid var(--v-border-200);
    :deep(.wd-textarea__body) {
      height: 240rpx !important;
    }
  }
}

.person-info-source-popup {
  background: var(--v-bg-50);

  &__item {
    height: 108rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--v-bg-000);

    &--divider {
      border-bottom: 4rpx solid var(--v-border-100);
    }
  }

  &__cancel {
    margin-top: 16rpx;
  }
}
</style>
