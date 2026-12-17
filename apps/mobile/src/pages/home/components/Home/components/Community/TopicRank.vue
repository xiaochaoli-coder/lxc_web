<script setup lang="ts">
import type { TopicMentionFeedItem } from '@valulu/api/community'
import { api_getTopicRanking } from '@valulu/api/community'
import { useRequest } from 'alova/client'
import { useRefresh } from '@/components/Refresh'
import { SkeletonParagraph, SkeletonText } from '@/components/Skeleton'
import { formatTopicHeatScore } from '@/pages/community/utils/formatTopicHeat'
import { homeExtraPageContextKey } from '@/pages/home/components/Home/homeExtraPageContext'

const props = defineProps<{
  active: boolean
}>()

const router = useRouter()
const TOPIC_RANK_LIMIT = 10

const homeExtraPageContext = inject(homeExtraPageContextKey, null)

const { data: topicList, loading, send } = useRequest(
  () => api_getTopicRanking({ limit: TOPIC_RANK_LIMIT }),
  {
    immediate: false,
    initialData: () => [] as TopicMentionFeedItem[]
  }
)

const pinnedList = computed(() => {
  return topicList.value.filter((item: TopicMentionFeedItem) => item.isPinned)
})

const rankList = computed(() => {
  return topicList.value.filter((item: TopicMentionFeedItem) => !item.isPinned)
})

const scrollable = computed(() => {
  if (!homeExtraPageContext) return true
  return homeExtraPageContext.isExtraPageAtTop.value
})

function rankNumClass(rankIndex: number) {
  const rank = rankIndex + 1
  if (rank === 1) return 'topic-rank__num--1'
  if (rank === 2) return 'topic-rank__num--2'
  if (rank === 3) return 'topic-rank__num--3'
  return 'topic-rank__num--rest'
}

function handleTopicClick(topicKey: string) {
  if (!topicKey) return
  router.push({
    path: '/pages/community/Topic',
    query: { topicKey }
  })
}

function onScroll() {
  homeExtraPageContext?.checkExtraPageReachTop()
}

const { register, unregister } = useRefresh()
let refreshHandlerId: number | null = null

watch(
  () => props.active,
  isActive => {
    if (isActive) {
      if (refreshHandlerId === null) {
        refreshHandlerId = register(send)
      }
      send()
      return
    }
    if (refreshHandlerId !== null) {
      unregister(refreshHandlerId)
      refreshHandlerId = null
    }
  },
  { immediate: true }
)

onBeforeUnmount(() => {
  if (refreshHandlerId !== null) {
    unregister(refreshHandlerId)
  }
})
</script>

<template>
  <scroll-view
    class="topic-rank"
    :scroll-y="scrollable"
    @scroll="onScroll"
  >
    <view class="topic-rank__inner">
      <template v-if="loading">
        <view
          v-for="item in TOPIC_RANK_LIMIT"
          :key="item"
          class="topic-rank__row topic-rank__row--skeleton"
        >
          <SkeletonText class="topic-rank__skeleton-rank" font="text-body-3b" />
          <SkeletonParagraph class="topic-rank__skeleton-topic" font="text-body-3" row="1" />
          <SkeletonText class="topic-rank__skeleton-heat" font="text-caption-1" />
        </view>
      </template>

      <template v-else-if="topicList.length">
        <view
          v-for="item in pinnedList"
          :key="item.topicKey"
          class="topic-rank__row"
          @click="handleTopicClick(item.topicKey)"
        >
          <text class="topic-rank__pin text-caption-2">
            {{ $t('community.pin') }}
          </text>
          <text class="topic-rank__topic text-caption-1 color-text-950">
            #{{ item.topicName }}
          </text>
          <text class="topic-rank__heat text-caption-2 color-text-500">
            {{ formatTopicHeatScore(Number(item.heatScore)) }}
          </text>
        </view>

        <view
          v-for="(item, index) in rankList"
          :key="item.topicKey"
          class="topic-rank__row"
          @click="handleTopicClick(item.topicKey)"
        >
          <text
            class="topic-rank__num text-caption-1"
            :class="rankNumClass(Number(index))"
          >
            {{ Number(index) + 1 }}
          </text>
          <text class="topic-rank__topic text-caption-1 color-text-950">
            #{{ item.topicName }}
          </text>
          <text class="topic-rank__heat text-caption-2 color-text-500">
            {{ formatTopicHeatScore(Number(item.heatScore)) }}
          </text>
        </view>
      </template>

      <view v-else class="topic-rank__empty">
        <v-empty />
      </view>
    </view>
  </scroll-view>
</template>

<style scoped lang="less">
.topic-rank {
  height: 100%;
  padding: 0rpx 32rpx 32rpx 32rpx;

  &__inner {
    padding-bottom: 32rpx;
  }

  &__row {
    display: flex;
    align-items: center;
    gap: 24rpx;
    min-height: 88rpx;
    padding: 24rpx 0rpx;
    background: var(--v-bg-000);

    &--skeleton {
      gap: 24rpx;
    }
  }

  &__num {
    flex-shrink: 0;
    width: 32rpx;
    text-align: left;
    font-variant-numeric: tabular-nums;

    &--1 {
      color: var(--v-state-error-500);
    }

    &--2 {
      color: var(--v-state-yellow-600);
    }

    &--3 {
      color: var(--v-state-warning-600);
    }

    &--rest {
      color: var(--v-text-600);
    }
  }

  &__pin {
    flex-shrink: 0;
    padding: 4rpx 12rpx;
    background: var(--v-bg-brand-1-light);
    color: var(--v-text-brand-1);
  }

  &__topic {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__heat {
    flex-shrink: 0;
    font-variant-numeric: tabular-nums;
  }

  &__skeleton-rank {
    width: 32rpx;
    flex-shrink: 0;
  }

  &__skeleton-topic {
    flex: 1;
    min-width: 0;
  }

  &__skeleton-heat {
    width: 160rpx;
    flex-shrink: 0;
  }

  &__empty {
    padding: 80rpx 32rpx;
  }
}
</style>
