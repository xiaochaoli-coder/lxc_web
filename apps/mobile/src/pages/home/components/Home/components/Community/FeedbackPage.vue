<script setup lang="ts">
import { SkeletonCircle, SkeletonParagraph, SkeletonText } from '@/components/Skeleton'
import PostList from '@/pages/community/components/PostList/index.vue'
import { useFeedbackPostList } from '@/pages/community/hooks/useFeedbackPostList'

const props = defineProps<{
  active: boolean
}>()

const {
  topicFilterOptions,
  currentTopicId,
  postList,
  loading,
  noMore,
  reload,
  loadMore,
  handleTopicChange
} = useFeedbackPostList({
  active: computed(() => props.active)
})
</script>

<template>
  <view class="community-feedback-page">
    <PostList
      :data="postList"
      :loading="loading"
      :no-more="noMore"
      :active="props.active"
      is-feedback
      padding-bottom="32"
      @reload="reload"
      @load-more="loadMore"
    >
      <template #top>
        <scroll-view
          v-if="topicFilterOptions.length"
          class="community-feedback-page__topics"
          scroll-x
          :show-scrollbar="false"
        >
          <view class="community-feedback-page__topics-inner">
            <view
              v-for="item in topicFilterOptions"
              :key="String(item.value)"
              class="community-feedback-page__topic"
              :class="{ 'community-feedback-page__topic--active': currentTopicId === item.value }"
              @click="handleTopicChange(item.value)"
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
        <view v-for="item in 10" :key="item" class="community-feedback-page__skeleton">
          <view class="flex gap-24rpx">
            <SkeletonCircle size="96" />
            <view class="flex-1">
              <SkeletonText font="text-body-3b" />
              <SkeletonParagraph class="mt-16rpx" font="text-body-3" row="4" />
            </view>
          </view>
        </view>
      </template>
    </PostList>
  </view>
</template>

<style scoped lang="less">
.community-feedback-page {
  height: 100%;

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

  &__skeleton {
    padding: 32rpx;
    border-bottom: 1px solid var(--v-border-200);
  }
}
</style>
