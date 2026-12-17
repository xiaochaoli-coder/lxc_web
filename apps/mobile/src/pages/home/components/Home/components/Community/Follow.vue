<script setup lang="ts">
import { SkeletonCircle, SkeletonParagraph, SkeletonText } from '@/components/Skeleton'
import PostList from '@/pages/community/components/PostList/index.vue'
import RecommendList from '@/pages/community/components/RecommendList/index.vue'
import { useCommunityFeed } from '@/pages/community/hooks/useCommunityFeed'

const props = defineProps<{
  active: boolean
}>()

const {
  postList,
  loading,
  noMore,
  reload,
  loadMore
} = useCommunityFeed({
  feedType: 'follow',
  active: computed(() => props.active)
})
</script>

<template>
  <view class="community-follow-page">
    <PostList
      :data="postList"
      :loading="loading"
      :no-more="noMore"
      :active="props.active"
      padding-bottom="32"
      @reload="reload"
      @load-more="loadMore"
    >
      <template #loading>
        <view v-for="item in 10" :key="item" class="community-follow-page__skeleton">
          <view class="flex gap-24rpx">
            <SkeletonCircle size="96" />
            <view class="flex-1">
              <SkeletonText font="text-body-3b" />
              <SkeletonParagraph class="mt-16rpx" font="text-body-3" row="4" />
            </view>
          </view>
        </view>
      </template>
      <template #empty>
        <RecommendList
          :title="$t('community.recommendFollow')"
          :show-fans="false"
          :border="false"
          :size="10"
        />
      </template>
    </PostList>
  </view>
</template>

<style scoped lang="less">
.community-follow-page {
  height: 100%;

  &__skeleton {
    padding: 32rpx;
    border-bottom: 1px solid var(--v-border-200);
  }
}
</style>
