<script setup lang="ts">
import { useOpenCommunityWeb } from '@/pages/community/hooks/useOpenCommunityWeb'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { showLoginDialog } from '@/utils/alova'

defineOptions({
  name: 'PersonalEntry'
})

const appStore = useAppStore()
const userStore = useUserStore()
const router = useRouter()
const { openCommunityWeb } = useOpenCommunityWeb()

const menuVisible = ref(false)

const avatarSrc = computed(() => userStore.userInfo?.icon || '/static/my/avatar.png')

function openMenu() {
  if (!ensureLogin()) return
  menuVisible.value = true
}

function closeMenu() {
  menuVisible.value = false
}

function ensureLogin() {
  if (userStore.isLogin) return true
  showLoginDialog()
  return false
}

function openCommunityPage(path: string) {
  closeMenu()
  if (!ensureLogin()) return
  openCommunityWeb(path)
}

function handleMyPage() {
  closeMenu()
  if (!ensureLogin()) return
  router.push('/pages/community/Personal')
}

function handleNotification() {
  closeMenu()
  if (!ensureLogin()) return
  router.push('/pages/community/Notice')
}

function handlePostText() {
  openCommunityPage('/appCommunity/postTextImgEdit')
}

function handlePostArticle() {
  openCommunityPage('/appCommunity/postArticleEdit')
}

function handleVideoPost() {
  openCommunityPage('/appCommunity/postVideoEdit')
}

function handleFeedback() {
  openCommunityPage('/appCommunity/postFeedback')
}
</script>

<template>
  <view class="personal-entry">
    <view class="personal-entry__btn" @click.stop="openMenu">
      <v-svg-icon icon="Add1" size="56" :color="appStore.semanticColor.icon['static-0']" />
    </view>

    <v-popup v-model="menuVisible" :header="false">
      <view class="personal-entry-menu">
        <view class="personal-entry-menu__toolbar">
          <view class="personal-entry-menu__profile" @click="handleMyPage">
            <image
              class="personal-entry-menu__avatar"
              :src="avatarSrc"
              mode="aspectFill"
            />
            <text class="text-body-3 color-text-950">
              {{ $t('community.myPage') }}
            </text>
          </view>
          <view class="personal-entry-menu__notice" @click="handleNotification">
            <v-svg-icon
              icon="BellNotification"
              size="48"
              :color="appStore.semanticColor.icon['950']"
            />
          </view>
        </view>

        <view class="personal-entry-menu__actions">
          <view class="personal-entry-menu__action" @click="handlePostText">
            <v-svg-icon
              icon="Edit"
              size="48"
              :color="appStore.semanticColor.icon['950']"
            />
            <text class="text-caption-2 color-text-950">
              {{ $t('community.postDetail') }}
            </text>
          </view>
          <view class="personal-entry-menu__action" @click="handlePostArticle">
            <v-svg-icon
              icon="SmartContract"
              size="48"
              :color="appStore.semanticColor.icon['950']"
            />
            <text class="text-caption-2 color-text-950">
              {{ $t('community.articleEdit') }}
            </text>
          </view>
          <view class="personal-entry-menu__action" @click="handleVideoPost">
            <v-svg-icon
              icon="Video"
              size="48"
              :color="appStore.semanticColor.icon['950']"
            />
            <text class="text-caption-2 color-text-950">
              {{ $t('community.video') }}
            </text>
          </view>
          <view class="personal-entry-menu__action" @click="handleFeedback">
            <v-svg-icon
              icon="FeedBack"
              size="48"
              :color="appStore.semanticColor.icon['950']"
            />
            <text class="text-caption-2 color-text-950">
              {{ $t('community.rewardFeedback') }}
            </text>
          </view>
        </view>
      </view>
    </v-popup>
  </view>
</template>

<style scoped lang="less">
.personal-entry {
  position: fixed;
  right: 16rpx;
  bottom: calc(24rpx + env(safe-area-inset-bottom));
  z-index: 10;

  &__btn {
    width: 92rpx;
    height: 92rpx;
    border-radius: 50%;
    background: var(--v-bg-brand-1);
    display: flex;
    align-items: center;
    justify-content: center;
  }
}

.personal-entry-menu {
  padding: 32rpx 32rpx 48rpx;
  background: var(--v-bg-000);

  &__toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: var(--v-bg-000);
  }

  &__profile {
    display: flex;
    align-items: center;
    gap: 16rpx;
    min-width: 0;
    flex: 1;
  }

  &__avatar {
    width: 80rpx;
    height: 80rpx;
    border-radius: 50%;
    flex-shrink: 0;
    background: var(--v-bg-100);
  }

  &__notice {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    padding: 8rpx;
  }

  &__actions {
    display: flex;
    gap: 32rpx;
    margin-top: 32rpx;
  }

  &__action {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 16rpx;
    padding: 16rpx 24rpx;
    background: var(--v-bg-brand-1-light);
  }
}
</style>
