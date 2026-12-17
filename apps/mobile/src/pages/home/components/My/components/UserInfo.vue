<script setup lang="ts">
import { api_uni_uploadImage } from '@valulu/api/file'
import { FileType, UserRole } from '@valulu/enums'
import dayjs from 'dayjs'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { $t } from '@/utils'

const emit = defineEmits<{
  (e: 'save', payload: { nickname: string, avatarFilePath?: string }): void
}>()

const appStore = useAppStore()
const userStore = useUserStore()

const router = useRouter()

const popupVisible = ref(false)
const editNickname = ref('')
const selectedAvatarPath = ref<string | undefined>()

const avatarPreview = computed(() =>
  selectedAvatarPath.value || userStore.userInfo?.icon || '/static/my/avatar.png'
)

function handleLogin() {
  router.push('/pages/login/login')
}
const { top: safeTop } = uni.getWindowInfo().safeAreaInsets
function openEditPopup() {
  editNickname.value = userStore.userInfo?.username ?? ''
  selectedAvatarPath.value = undefined
  popupVisible.value = true
}

function closeEditPopup() {
  popupVisible.value = false
}
const toast = useToast()
function checkAvatar(file: any) {
  // const isImage = file!.path.endsWith('.jpg') || file!.path.endsWith('.jpeg') || file!.path.endsWith('.png')
  // if (!isImage) {
  //   toast.warning({ msg: $t('user.uploadedMustBePicture'), duration: 1500, direction: 'vertical' })
  //   return false
  // }
  if (file!.size / 1024 / 1024 > 3) {
    toast.warning({ msg: `${$t('user.pictureMaxSizeWarn')}3MB!`, duration: 1500, direction: 'vertical' })
    return false
  }

  return true
}

function handleChooseAvatar() {
  uni.chooseImage({
    count: 1,
    sizeType: ['compressed'],
    sourceType: ['album', 'camera'],
    success: (res: any) => {
      const file = Array.isArray(res.tempFiles) ? res.tempFiles[0] : res.tempFiles
      const filePath = res.tempFilePaths?.[0] ?? res.tempFiles?.[0]?.path
      if (file && checkAvatar(file)) {
        api_uni_uploadImage({
          filePath,
          fileTypeEnum: FileType.AVATAR
        }).then((url: any) => {
          selectedAvatarPath.value = url
        }).catch((error: any) => {
          console.log('error', error)
        })
      }
    }
  })
}

function handleSave() {
  emit('save', {
    nickname: editNickname.value.trim(),
    avatarFilePath: selectedAvatarPath.value
  })
  closeEditPopup()
}

watch(popupVisible, val => {
  if (val) {
    editNickname.value = userStore.userInfo?.username ?? ''
    selectedAvatarPath.value = undefined
  }
})

onMounted(() => {
  userStore.getUserInfo()
})

const permission = computed(() => {
  switch (userStore.userRole) {
    case UserRole.VIP_PRO:
      return $t('user.permissionVipPro')
    case UserRole.VIP:
      return $t('user.permissionVip')
    default:
      return ''
  }
})
</script>

<template>
  <view class="h-192rpx p-x-32rpx">
    <view
      v-if="!userStore.isLogin"
      class="h-100% flex justify-between items-center"
      @click="handleLogin"
    >
      <view class="flex items-center gap-32rpx">
        <image class="w-96rpx h-96rpx" src="/static/my/avatar.png" />
        <view class="text-body-2b color-text-950">
          {{ $t("login.login") }}/{{ $t("login.register") }}
        </view>
      </view>
      <v-svg-icon
        icon="TaillessLineArrowRight1"
        size="32rpx"
        :color="appStore.semanticColor.icon['950']"
      />
    </view>
    <view v-else class="h-100% flex items-center gap-32rpx">
      <image
        class="w-96rpx h-96rpx"
        :src="userStore.userInfo?.icon || '/static/my/avatar.png'"
        mode="aspectFill"
      />
      <view>
        <view class="flex items-center gap-16rpx text-body-2b color-text-950">
          Hi,
          <text class="user-name">
            {{ userStore.userInfo?.username }}
          </text>
          <v-user-type />
        </view>
        <view class="mt-8rpx text-caption-2 color-text-300">
          <text v-if="userStore.userInfo?.permissionExpired">
            {{ permission }} {{ $t("user.expireTime", [dayjs(userStore.userInfo?.permissionExpired).format("YYYY/MM/DD HH:mm:ss")]) }}
          </text>
        </view>
      </view>
      <view class="edit-icon" @click="openEditPopup">
        <v-svg-icon icon="TaillessLineArrowRight1" :fixed-color="false" size="48rpx" :color="appStore.semanticColor.icon['500']" />
      </view>
    </view>
  </view>

  <wd-popup
    v-model="popupVisible"
    position="right"
    :z-index="100"
    :close-on-click-modal="false"
    custom-style="width: 100%; height: 100%;"
    @close="closeEditPopup"
  >
    <view class="edit-profile" :style="{ paddingTop: `${safeTop + 52}px` }">
      <view class="edit-profile__header">
        <view class="edit-profile__back" @click="closeEditPopup">
          <v-svg-icon icon="TaillessLineArrowLeft1" size="48rpx" :color="appStore.semanticColor.icon['950']" />
        </view>
        <text class="edit-profile__title text-body-3b color-text-950">
          {{ $t('user.editProfile') }}
        </text>
      </view>

      <view class="edit-profile__avatar-wrap" @click="handleChooseAvatar">
        <image class="edit-profile__avatar" :src="avatarPreview" mode="aspectFill" />
        <view class="edit-profile__avatar-mask">
          <v-svg-icon icon="Snapshot" size="40rpx" :color="appStore.semanticColor.icon['950']" />
        </view>
      </view>

      <view class="edit-profile__field">
        <text class="edit-profile__label text-body-3 color-text-950">
          {{ $t('user.nickname') }}
        </text>
        <wd-input
          v-model="editNickname"
          class="edit-profile__input"
          clearable
          :placeholder="$t('user.enterUserName')"
        />
      </view>

      <wd-button
        type="primary"
        size="large"
        block
        class="edit-profile__save"
        @click="handleSave"
      >
        {{ $t('common.save') }}
      </wd-button>
    </view>
  </wd-popup>
</template>

<style scoped lang="less">
@import '@/styles/mixin.less';
.edit-icon {
  flex: 1;
  display: flex;
  justify-content: flex-end;
  align-items: center;
}
.user-name {
  max-width: 350rpx;
  .text-overflow-ellipsis(1);
}

.edit-profile {
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 0 32rpx;
  background: var(--v-bg-000);

  &__header {
    display: flex;
    align-items: center;
    padding: 32rpx 0;
    gap: 24rpx;
  }

  &__back {
    padding: 8rpx;
    margin: -8rpx 0 -8rpx -8rpx;
  }

  &__title {
    flex: 1;
    text-align: center;
    margin-right: 64rpx;
  }

  &__avatar-wrap {
    position: relative;
    width: 192rpx;
    height: 192rpx;
    margin: 0 auto 48rpx;
    flex-shrink: 0;
  }

  &__avatar {
    width: 100%;
    height: 100%;
    border-radius: 50%;
    background: var(--v-bg-50);
  }

  &__avatar-mask {
    position: absolute;
    right: 0;
    bottom: 0;
    width: 64rpx;
    height: 64rpx;
    background: var(--v-bg-000);
    box-shadow: 0 0 4px 0 rgba(0, 0, 0, 0.15);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__field {
    margin-bottom: 48rpx;
  }

  &__label {
    display: block;
    margin-bottom: 16rpx;
  }

  &__input {
    width: 100%;
  }
}
</style>
