<script setup lang="ts">
import { useOpenCommunityWeb } from '@/pages/community/hooks/useOpenCommunityWeb'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { showLoginDialog } from '@/utils/alova'

const appStore = useAppStore()
const userStore = useUserStore()
const router = useRouter()
const instance = getCurrentInstance()
const { openCommunityWeb } = useOpenCommunityWeb()

const entryId = computed(() => `community-entry-${instance?.uid ?? 0}`)
/** 快捷发帖按钮是否显示（随 community-entry 可见性淡入淡出） */
const showContent = ref(false)
const menuVisible = ref(false)

const avatarSrc = computed(() => userStore.userInfo?.icon || '/static/my/avatar.png')

const FADE_IN_DELAY_MS = 500

let intersectionObserver: UniApp.IntersectionObserver | null = null
let fadeInTimer: ReturnType<typeof setTimeout> | null = null

function updateShowContent(visible: boolean) {
  if (fadeInTimer) {
    clearTimeout(fadeInTimer)
    fadeInTimer = null
  }
  if (!visible) {
    showContent.value = false
    menuVisible.value = false
    return
  }
  fadeInTimer = setTimeout(() => {
    showContent.value = true
    fadeInTimer = null
  }, FADE_IN_DELAY_MS)
}

function setupVisibilityObserver() {
  if (!instance) return
  intersectionObserver?.disconnect()
  intersectionObserver = uni.createIntersectionObserver(instance.proxy as any, {
    thresholds: [0, 0.01]
  })
  intersectionObserver.relativeToViewport()
  intersectionObserver.observe(`#${entryId.value}`, res => {
    updateShowContent(res.intersectionRatio > 0)
  })
}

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

onMounted(() => {
  nextTick(() => {
    setupVisibilityObserver()
  })
})

onUnmounted(() => {
  if (fadeInTimer) {
    clearTimeout(fadeInTimer)
    fadeInTimer = null
  }
  intersectionObserver?.disconnect()
  intersectionObserver = null
})

watch(() => showContent.value, (newVal: boolean) => {
  appStore.setCommunityEntryVisible(newVal)
})

onUnmounted(() => {
  appStore.setCommunityEntryVisible(false)
})

defineExpose({ showContent, menuVisible })
</script>

<template>
  <view :id="entryId" class="community-entry">
    <view
      class="community-entry__content"
      :class="{ 'community-entry__content--visible': showContent }"
      @click.stop="openMenu"
    >
      <v-svg-icon icon="Add1" size="56" :color="appStore.semanticColor.icon['static-0']" />
    </view>

    <v-popup v-model="menuVisible" :header="false">
      <view class="community-entry-menu">
        <view class="community-entry-menu__toolbar">
          <view class="community-entry-menu__profile" @click="handleMyPage">
            <image
              class="community-entry-menu__avatar"
              :src="avatarSrc"
              mode="aspectFill"
            />
            <text class="text-body-3 color-text-950">
              {{ $t('community.myPage') }}
            </text>
          </view>
          <view class="community-entry-menu__notice" @click="handleNotification">
            <v-svg-icon
              icon="BellNotification"
              size="48"
              :color="appStore.semanticColor.icon['950']"
            />
          </view>
        </view>

        <view class="community-entry-menu__actions">
          <view class="community-entry-menu__action" @click="handlePostText">
            <v-svg-icon
              icon="Edit"
              size="48"
              :color="appStore.semanticColor.icon['950']"
            />
            <text class="text-caption-2 color-text-950">
              {{ $t('community.postDetail') }}
            </text>
          </view>
          <view class="community-entry-menu__action" @click="handlePostArticle">
            <v-svg-icon
              icon="SmartContract"
              size="48"
              :color="appStore.semanticColor.icon['950']"
            />
            <text class="text-caption-2 color-text-950">
              {{ $t('community.articleEdit') }}
            </text>
          </view>
          <view class="community-entry-menu__action" @click="handleVideoPost">
            <v-svg-icon
              icon="Video"
              size="48"
              :color="appStore.semanticColor.icon['950']"
            />
            <text class="text-caption-2 color-text-950">
              {{ $t('community.video') }}
            </text>
          </view>
          <view class="community-entry-menu__action" @click="handleFeedback">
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
.community-entry {
  position: absolute;
  bottom: 24rpx;
  right: 16rpx;

  &__content {
    width: 92rpx;
    height: 92rpx;
    background: var(--v-bg-brand-1);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.3s ease;

    &--visible {
      opacity: 1;
      pointer-events: auto;
    }
  }
}

.community-entry-menu {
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
