<script setup lang="ts">
import { api_recommendFollow } from '@valulu/api/community'
import { useRequest } from 'alova/client'
import { SkeletonCircle, SkeletonText } from '@/components/Skeleton'
import SvgIcon from '@/components/SvgIcon'
import User from '@/pages/community/components/User/index.vue'
import { useAppStore } from '@/stores/app'

const props = withDefaults(defineProps<{
  size?: number
  title?: string
  showFans?: boolean
  showIntroduction?: boolean
  border?: boolean
  ellipsisWidth?: number | string
}>(), {
  size: 3,
  title: '',
  showFans: true,
  showIntroduction: true,
  border: true
})

const appStore = useAppStore()
const page = ref(1)

const { loading, data, send: getRecommendFollow } = useRequest(() => api_recommendFollow({
  page: page.value,
  limit: props.size
}), {
  initialData: () => []
})

function handleLoadMore() {
  if (loading.value) return
  page.value++
  getRecommendFollow()
}
</script>

<template>
  <view class="recommend-list" :class="{ 'recommend-list--border': props.border }">
    <view class="recommend-list__header">
      <text class="text-body-2b color-text-950">
        {{ props.title }}
      </text>
      <view class="recommend-list__reload" @click="handleLoadMore">
        <SvgIcon
          icon="LineArrowSynchronize2"
          size="32"
          :color="appStore.semanticColor.icon['brand-1']"
          :spin="loading"
        />
        <text class="text-caption-1 color-text-brand-1">
          {{ $t('community.loadMore') }}
        </text>
      </view>
    </view>

    <template v-if="loading">
      <view v-for="item in props.size" :key="item" class="recommend-list__skeleton">
        <SkeletonCircle size="84" />
        <view class="recommend-list__skeleton-info">
          <SkeletonText font="text-caption-1b" />
          <SkeletonText class="mt-8rpx" font="text-caption-2" />
        </view>
      </view>
    </template>

    <template v-else>
      <User
        v-for="item in data"
        :key="item.userId"
        :user-info="item"
        :show-fans="props.showFans"
        :show-introduction="props.showIntroduction"
        :ellipsis-width="props.ellipsisWidth"
        class="recommend-list__item"
      />
    </template>
  </view>
</template>

<style scoped lang="less">
.recommend-list {
  width: 100%;
  padding: 0rpx 32rpx 32rpx 32rpx;

  &--border {
    border: 1px solid var(--v-border-200);
    border-radius: 8rpx;
    padding: 32rpx 32rpx 0;
  }

  &__header {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 32rpx;
  }

  &__reload {
    display: flex;
    align-items: center;
    gap: 8rpx;
    white-space: nowrap;
  }

  &__item {
    margin-bottom: 32rpx;
  }

  &__skeleton {
    display: flex;
    align-items: flex-start;
    gap: 24rpx;
    margin-bottom: 32rpx;
  }

  &__skeleton-info {
    flex: 1;
    min-width: 0;
  }
}
</style>
