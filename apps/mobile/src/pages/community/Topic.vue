<script setup lang="ts">
import type { TopicSortMode } from '@/pages/community/hooks/useCommunityTopicFeed'
import { SkeletonParagraph, SkeletonText } from '@/components/Skeleton'
import PostList from '@/pages/community/components/PostList/index.vue'
import { useCommunityTopicFeed } from '@/pages/community/hooks/useCommunityTopicFeed'
import { useOpenCommunityWeb } from '@/pages/community/hooks/useOpenCommunityWeb'
import { formatTopicHeatScore } from '@/pages/community/utils/formatTopicHeat'
import { useUserStore } from '@/stores/user'
import { showLoginDialog } from '@/utils/alova'

definePage({
  layout: false
})

const route = useRoute()
const userStore = useUserStore()
const { openCommunityWeb } = useOpenCommunityWeb()

const topicKey = computed(() => {
  const raw = route.query?.topicKey ?? route.params?.topicKey
  return raw ? String(Array.isArray(raw) ? raw[0] : raw) : ''
})

const {
  topicInfo,
  topicLoading,
  postList,
  loading,
  noMore,
  sortMode,
  reload,
  loadMore,
  handleSortChange
} = useCommunityTopicFeed(topicKey)

const sortOptions = computed(() => [
  { value: 'hot', label: $t('community.hottest') },
  { value: 'latest', label: $t('community.newest') }
])

function onSortTabChange({ name }: { name: string | number }) {
  handleSortChange(name as TopicSortMode)
}

const rankBadgeText = computed(() => {
  if (!topicInfo.value) return ''
  if (topicInfo.value.isPinned) return $t('community.pin')
  if (topicInfo.value.hotRank) return `TOP ${topicInfo.value.hotRank}`
  return ''
})

function formatDiscussionCount(count: number) {
  return $b(count).toFormatKMB({ decimalPlaces: 0 })
}

function handleJoinDiscussion() {
  if (!userStore.isLogin) {
    showLoginDialog()
    return
  }
  const key = topicKey.value
  const name = topicInfo.value?.topicName || ''
  if (!key || !name) return
  openCommunityWeb(`/appCommunity/postTextImgEdit?data=${encodeURIComponent(`${key}-${name}`)}`)
}

function handlePostSuccess() {
  void reload()
}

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
      {{ $t('community.topicRankPageTitle') }}
    </template>

    <view :key="topicKey" class="topic-page">
      <view class="topic-page__body">
        <PostList
          :key="topicKey"
          :data="postList"
          :loading="loading"
          :no-more="noMore"
          :active="true"
          top-scrollable
          padding-bottom="160"
          padding-top="16"
          @reload="reload"
          @load-more="loadMore"
        >
          <template #top>
            <view class="topic-page__intro">
              <template v-if="topicLoading">
                <SkeletonParagraph class="topic-page__skeleton-title" font="text-body-1b" row="1" />
                <view class="topic-page__skeleton-meta">
                  <SkeletonText class="topic-page__skeleton-badge" font="text-caption-2" />
                  <SkeletonText class="topic-page__skeleton-stat" font="text-caption-1" />
                </view>
              </template>
              <template v-else-if="topicInfo">
                <text class="topic-page__name text-body-1b color-text-950">
                  #{{ topicInfo.topicName }}
                </text>
                <view class="topic-page__meta">
                  <text
                    v-if="rankBadgeText"
                    class="topic-page__badge text-caption-2b"
                  >
                    {{ rankBadgeText }}
                  </text>
                  <text class="text-caption-1 color-text-500">
                    {{ formatTopicHeatScore(Number(topicInfo.heatScore)) }}{{ $t('community.viewText') }}
                  </text>
                  <text class="text-caption-1 color-text-500">
                    {{ formatDiscussionCount(Number(topicInfo.discussionCount)) }}{{ $t('community.topicDiscussionLabel') }}
                  </text>
                </view>
              </template>
            </view>

            <view class="topic-page__sort">
              <wd-tabs
                :model-value="sortMode"
                slidable="always"
                @change="onSortTabChange"
              >
                <wd-tab
                  v-for="item in sortOptions"
                  :key="item.value"
                  :name="item.value"
                  :title="item.label"
                />
              </wd-tabs>
            </view>
          </template>

          <template #loading>
            <view v-for="item in 10" :key="item" class="topic-page__skeleton-post">
              <view class="flex gap-24rpx">
                <view class="topic-page__skeleton-avatar" />
                <view class="flex-1">
                  <SkeletonText font="text-body-3b" />
                  <SkeletonParagraph class="mt-16rpx" font="text-body-3" row="4" />
                </view>
              </view>
            </view>
          </template>
        </PostList>
      </view>

      <view class="topic-page__footer">
        <wd-button type="primary" size="large" block @click="handleJoinDiscussion">
          {{ $t('community.topicJoinDiscussion') }}
        </wd-button>
      </view>
    </view>
  </uni-layout>
</template>

<style scoped lang="less">
.topic-page {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: var(--v-bg-000);

  &__body {
    flex: 1;
    min-height: 0;
  }

  &__intro {
    background: var(--v-bg-000);
    padding: 16rpx 32rpx 0 32rpx;
  }

  &__name {
    display: block;
    margin-bottom: 16rpx;
    word-break: break-word;
  }

  &__meta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 16rpx;
    margin-bottom: 24rpx;
  }

  &__badge {
    padding: 4rpx 12rpx;
    background: var(--v-bg-brand-1-light);
    color: var(--v-text-brand-1);
  }

  &__sort {
    background: var(--v-bg-000);
    :deep(.wd-tabs__container) {
      display: none;
    }
  }

  &__skeleton-title {
    margin-bottom: 16rpx;
  }

  &__skeleton-meta {
    display: flex;
    align-items: center;
    gap: 16rpx;
    margin-bottom: 24rpx;
  }

  &__skeleton-badge {
    width: 96rpx;
  }

  &__skeleton-stat {
    width: 200rpx;
  }

  &__skeleton-post {
    padding: 32rpx;
    border-bottom: 1px solid var(--v-border-200);
  }

  &__skeleton-avatar {
    width: 80rpx;
    height: 80rpx;
    border-radius: 50%;
    background: var(--v-bg-200);
    flex-shrink: 0;
  }

  &__footer {
    flex-shrink: 0;
    padding: 16rpx 32rpx;
    background: var(--v-bg-000);
    border-top: 1px solid var(--v-border-200);
  }
}
</style>
