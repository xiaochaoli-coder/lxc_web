<script setup lang="ts">
import { SkeletonCircle, SkeletonParagraph, SkeletonText } from '@/components/Skeleton'
import PersonalEntry from '@/pages/community/components/PersonalEntry.vue'
import PersonInfoEdit from '@/pages/community/components/PersonInfoEdit.vue'
import PostList from '@/pages/community/components/PostList/index.vue'
import { usePersonalPage } from '@/pages/community/hooks/usePersonalPage'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { showLoginDialog } from '@/utils/alova'

definePage({
  layout: false
})

const route = useRoute()
const userStore = useUserStore()
const appStore = useAppStore()

function readRouteUserId() {
  const raw = route.query?.userId
  if (raw) return String(Array.isArray(raw) ? raw[0] : raw)

  const pages = getCurrentPages()
  const current = pages[pages.length - 1] as { options?: Record<string, string> } | undefined
  const optionId = current?.options?.userId
  return optionId ? String(optionId) : ''
}

const routeUserId = ref(readRouteUserId())

watch(
  () => route.query?.userId,
  () => {
    routeUserId.value = readRouteUserId()
  }
)

const isSelf = computed(() => {
  if (!routeUserId.value) return true
  if (!userStore.isLogin) return false
  return String(userStore.userInfo?.id) === routeUserId.value
})

/** 始终优先使用路由上的 userId，避免 isSelf 误判导致先查自己 */
const userId = computed(() => {
  if (routeUserId.value) return routeUserId.value
  return String(userStore.userInfo?.id ?? '')
})

const editVisible = ref(false)

const toast = useToast()
const dialog = useDialog()

const {
  currentTab,
  tabOptions,
  userInfo,
  postList,
  loading,
  noMore,
  isFeedbackTab,
  topicFilterOptions,
  currentTopicId,
  reload,
  loadMore,
  handleTabChange,
  handleFeedbackTopicChange,
  handleFollowToggle,
  followLoading,
  unfollowLoading,
  handleFollowersClick,
  handleFollowingClick,
  fetchUserInfo
} = usePersonalPage({
  userId,
  isSelf,
  toast,
  dialog
})

const pageTitle = computed(() => {
  if (isSelf.value) return $t('community.myPage')
  return userInfo.value?.username || $t('community.myPage')
})

function formatStatCount(value: unknown) {
  return $b(Number(value ?? 0)).toFormatKMB({ decimalPlaces: 0 })
}

/** wd-tabs 数字 value 为 0 起始索引，需与 PersonalTab 枚举映射 */
const activeTabIndex = computed({
  get() {
    const index = tabOptions.value.findIndex(item => item.value === currentTab.value)
    return index >= 0 ? index : 0
  },
  set(index: number) {
    const tab = tabOptions.value[index]
    if (tab) handleTabChange(tab.value)
  }
})

function openEdit() {
  editVisible.value = true
}

function handlePostSuccess() {
  void reload()
}

watch(isSelf, value => {
  if (value && !userStore.isLogin) {
    showLoginDialog()
  }
}, { immediate: true })

onMounted(() => {
  uni.$on('communityPostSuccess', handlePostSuccess)
})

onBeforeUnmount(() => {
  uni.$off('communityPostSuccess', handlePostSuccess)
})
</script>

<template>
  <uni-layout name="default" :refresh="false">
    <template #title>
      <view class="personal-page__title">
        {{ pageTitle }}
      </view>
    </template>

    <view class="personal-page">
      <view class="personal-page__body">
        <PostList
          :data="postList"
          :loading="loading"
          :no-more="noMore"
          :active="true"
          top-scrollable
          :is-feedback="isFeedbackTab"
          :can-operate="isSelf"
          :hide-more-menu="!isSelf"
          padding-bottom="160"
          @reload="reload"
          @load-more="loadMore"
          @refresh="reload"
        >
          <template #top>
            <view class="personal-page__header">
              <view
                class="personal-page__bg"
                :style="userInfo?.backgroundImage ? { backgroundImage: `url(${userInfo.backgroundImage})` } : undefined"
              />

              <view v-if="userInfo" class="personal-page__profile">
                <image
                  class="personal-page__avatar"
                  :src="userInfo.icon || '/static/my/avatar.png'"
                  mode="aspectFill"
                />
                <view class="personal-page__info flex-1 min-w-0">
                  <text class="personal-page__name text-body-2b color-text-950">
                    {{ userInfo.username }}
                  </text>
                  <text
                    v-if="userInfo.introduction"
                    class="personal-page__intro text-caption-1 color-text-500"
                  >
                    {{ userInfo.introduction }}
                  </text>
                </view>
              </view>

              <view v-else class="personal-page__profile personal-page__profile--skeleton">
                <SkeletonCircle size="128" />
                <view class="flex-1">
                  <SkeletonText font="text-body-1b" />
                  <SkeletonText class="mt-8rpx" font="text-caption-1" />
                </view>
              </view>

              <view v-if="userInfo" class="personal-page__stats">
                <view class="personal-page__stats-left">
                  <view class="personal-page__stat" @click="handleFollowersClick">
                    <text class="text-body-2b color-text-950">
                      {{ formatStatCount(userInfo.fansCount) }}
                    </text>
                    <text class="text-caption-1 color-text-500">
                      {{ $t('community.fans') }}
                    </text>
                  </view>
                  <view class="personal-page__stat" @click="handleFollowingClick">
                    <text class="text-body-2b color-text-950">
                      {{ formatStatCount(userInfo.followCount) }}
                    </text>
                    <text class="text-caption-1 color-text-500">
                      {{ $t('community.follow') }}
                    </text>
                  </view>
                  <view class="personal-page__stat" @click="handleFollowingClick">
                    <text class="text-body-2b color-text-950">
                      {{ formatStatCount(userInfo.likeCount) }}
                    </text>
                    <text class="text-caption-1 color-text-500">
                      {{ $t('community.like') }}
                    </text>
                  </view>
                  <view class="personal-page__stat" @click="handleFollowingClick">
                    <text class="text-body-2b color-text-950">
                      {{ formatStatCount(userInfo.repostCount) }}
                    </text>
                    <text class="text-caption-1 color-text-500">
                      {{ $t('community.reposted') }}
                    </text>
                  </view>
                </view>

                <wd-button
                  v-if="isSelf && userStore.isLogin"
                  size="medium"
                  type="info"
                  plain
                  hairline
                  style="width: 176rpx;"
                  @click="openEdit"
                >
                  {{ $t('community.editPage') }}
                </wd-button>
                <wd-button
                  v-else-if="!isSelf && userStore.isLogin"
                  size="medium"
                  :type="userInfo.followFlag ? 'info' : 'primary'"
                  :plain="!!userInfo.followFlag"
                  :loading="followLoading || unfollowLoading"
                  style="width: 176rpx;"
                  @click="handleFollowToggle"
                >
                  {{ userInfo.followFlag ? $t('community.unfollow') : $t('community.follow') }}
                </wd-button>
              </view>
            </view>

            <view class="personal-page__tabs mb-16rpx">
              <wd-tabs
                v-model="activeTabIndex"
                slidable="always"
              >
                <wd-tab
                  v-for="(item, index) in tabOptions"
                  :key="item.value"
                  :name="index"
                  :title="item.label"
                />
              </wd-tabs>
            </view>

            <scroll-view
              v-if="isFeedbackTab && topicFilterOptions.length"
              class="personal-page__topics"
              scroll-x
              :show-scrollbar="false"
            >
              <view class="personal-page__topics-inner">
                <view
                  v-for="item in topicFilterOptions"
                  :key="String(item.value)"
                  class="personal-page__topic"
                  :class="{ 'personal-page__topic--active': currentTopicId === item.value }"
                  @click="handleFeedbackTopicChange(item.value)"
                >
                  <text
                    :class="currentTopicId === item.value ? 'text-caption-1b color-text-brand-1' : 'text-caption-1 color-text-500'"
                  >
                    {{ item.label }}
                  </text>
                </view>
              </view>
            </scroll-view>
          </template>

          <template #loading>
            <view v-for="item in 10" :key="item" class="personal-page__skeleton-post">
              <view class="flex gap-24rpx">
                <SkeletonCircle size="80" />
                <view class="flex-1">
                  <SkeletonText font="text-body-3b" />
                  <SkeletonParagraph class="mt-16rpx" font="text-body-3" row="4" />
                </view>
              </view>
            </view>
          </template>
        </PostList>
      </view>

      <PersonInfoEdit
        v-if="isSelf"
        v-model="editVisible"
        :user-info="userInfo"
        @save="fetchUserInfo"
      />
      <PersonalEntry />
    </view>
  </uni-layout>
</template>

<style scoped lang="less">
@import '@/styles/mixin.less';

.personal-page__title {
  max-width: 475rpx;
  .text-overflow-ellipsis(1);
}
.personal-page {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: var(--v-bg-000);

  &__body {
    flex: 1;
    min-height: 0;
  }

  &__header {
    background: var(--v-bg-000);
  }

  &__bg {
    height: 200rpx;
    background: var(--v-bg-brand-1);
    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;
  }

  &__profile {
    display: flex;
    align-items: flex-start;
    gap: 24rpx;
    padding: 0 32rpx;
    margin-top: -28rpx;

    &--skeleton {
      margin-top: 24rpx;
      align-items: center;
    }
  }

  &__avatar {
    width: 160rpx;
    height: 160rpx;
    border-radius: 50%;
    border: 8rpx solid var(--v-bg-000);
    flex-shrink: 0;
    background: var(--v-bg-100);
  }

  &__info {
    padding-top: 48rpx;
    min-width: 0;
  }

  &__name {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__intro {
    display: -webkit-box;
    overflow: hidden;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 1;
    line-clamp: 1;
    margin-top: 4rpx;
    word-break: break-word;
  }

  &__stats {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 24rpx;
    padding: 24rpx 32rpx 16rpx;
  }

  &__stats-left {
    display: flex;
    align-items: center;
    gap: 64rpx;
    min-width: 0;
  }

  &__stat {
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  &__tabs {
    :deep(.wd-tabs__container) {
      display: none;
    }
  }

  &__topics {
    width: 100%;
    padding: 8rpx 32rpx 16rpx;
    background: var(--v-bg-000);
    white-space: nowrap;
  }

  &__topics-inner {
    display: inline-flex;
    align-items: center;
    gap: 16rpx;
    min-width: 100%;
  }

  &__topic {
    flex-shrink: 0;
    padding: 4rpx 10rpx;
    background: var(--v-bg-100);

    &--active {
      background: var(--v-bg-brand-1-light);
    }
  }

  &__skeleton-post {
    padding: 32rpx;
    border-bottom: 1px solid var(--v-border-200);
  }

  &__fab {
    position: fixed;
    right: 32rpx;
    bottom: calc(48rpx + env(safe-area-inset-bottom));
    z-index: 10;
    width: 92rpx;
    height: 92rpx;
    border-radius: 50%;
    background: var(--v-bg-brand-1);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__post-menu {
    display: flex;
    gap: 32rpx;
    padding: 32rpx;
    padding-bottom: calc(32rpx + env(safe-area-inset-bottom));
    background: var(--v-bg-000);
  }

  &__post-action {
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
