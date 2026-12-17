<script setup lang="ts">
import type { CommunityFeedType, CommunitySortMode } from '@/pages/community/hooks/useCommunityFeed'
import { SkeletonCircle, SkeletonParagraph, SkeletonText } from '@/components/Skeleton'
import FeedRefreshBar from '@/pages/community/components/FeedRefreshBar.vue'
import PostList from '@/pages/community/components/PostList/index.vue'
import { useCommunityFeed } from '@/pages/community/hooks/useCommunityFeed'

const props = defineProps<{
  feedType: CommunityFeedType
  active: boolean
}>()

const sortMode = ref<CommunitySortMode>('latest')
const feedRefreshRef = useTemplateRef<InstanceType<typeof FeedRefreshBar>>('feedRefresh')

const {
  postList,
  loading,
  noMore,
  topPost,
  showRefreshBar,
  reload,
  loadMore,
  handleSortChange
} = useCommunityFeed({
  feedType: props.feedType,
  sortMode,
  active: computed(() => props.active),
  refreshBarRef: feedRefreshRef
})
</script>

<template>
  <view class="community-feed-page">
    <PostList
      :data="postList"
      :loading="loading"
      :no-more="noMore"
      :active="props.active"
      padding-bottom="32"
      @reload="reload"
      @load-more="loadMore"
    >
      <template #top>
        <view class="community-feed-page__toolbar">
          <view class="community-feed-page__sort">
            <text
              class="text-caption-1"
              :class="sortMode === 'latest' ? 'color-text-950' : 'color-text-500'"
              @click="handleSortChange('latest')"
            >
              {{ $t('community.newest') }}
            </text>
            <text class="community-feed-page__sort-divider color-text-300">
              |
            </text>
            <text
              class="text-caption-1"
              :class="sortMode === 'hot' ? 'color-text-950' : 'color-text-500'"
              @click="handleSortChange('hot')"
            >
              {{ $t('community.hottest') }}
            </text>
          </view>
        </view>
        <FeedRefreshBar
          v-if="showRefreshBar"
          ref="feedRefresh"
          :top-post="topPost"
          :is-featured="props.feedType === 'featured'"
          @refresh="reload"
        />
      </template>
      <template #loading>
        <view v-for="item in 10" :key="item" class="community-feed-page__skeleton">
          <view class="flex gap-24rpx">
            <SkeletonCircle size="96" />
            <view class="flex-1">
              <SkeletonText font="text-body-3b" />
              <SkeletonParagraph class="mt-16rpx" font="text-body-3" row="4" />
            </view>
          </view>
        </view>
      </template>
      <slot name="empty" />
    </PostList>
  </view>
</template>

<style scoped lang="less">
.community-feed-page {
  height: 100%;

  &__toolbar {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    padding: 0rpx 32rpx 0;
    background: var(--v-bg-000);
  }

  &__sort {
    display: flex;
    align-items: center;
    gap: 16rpx;
  }

  &__sort-divider {
    font-size: 24rpx;
    line-height: 32rpx;
  }

  &__skeleton {
    padding: 32rpx;
    border-bottom: 1px solid var(--v-border-200);
  }
}
</style>
