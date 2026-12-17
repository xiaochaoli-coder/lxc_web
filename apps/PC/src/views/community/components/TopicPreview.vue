<script setup lang="ts">
import type { TopicMentionFeedItem } from '@valulu/api/community'
import { api_getTopicRanking } from '@valulu/api/community'
import { useRequest } from 'alova/client'
import Skeleton from '@/components/Skeleton'
import { formatTopicHeatScore } from '@/views/community/hook/useTopicMention'

interface Props {
  /** 不传或空字符串则不展示顶部标题区 */
  title?: string
  /** 是否在行首展示排名序号（顺序与接口返回一致） */
  showRank?: boolean
  /** 拉取条数，传给话题热榜接口 */
  limit: number
  /** 是否展示外边框（与 padding 解耦，无框场景可关） */
  bordered?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  showRank: false,
  bordered: true
})

/** 与完整榜单条数一致：小于该数量时展示「查看更多」入口 */
const TOPIC_RANKING_FULL_PAGE_SIZE = 10
const router = useRouter()

const { data: topicList, loading, send } = useRequest(
  () => api_getTopicRanking({ limit: props.limit }),
  {
    immediate: false,
    initialData: () => [] as TopicMentionFeedItem[]
  }
)

const rankList = computed(() => {
  return topicList.value.filter((item: TopicMentionFeedItem, index: number) => !item.isPinned)
})
const pinnedList = computed(() => {
  return topicList.value.filter((item: TopicMentionFeedItem, index: number) => item.isPinned)
})

watch(
  () => props.limit,
  () => send(),
  { immediate: true }
)

const showViewMoreLink = computed(() => props.limit < TOPIC_RANKING_FULL_PAGE_SIZE)

function rankNumClass(rankIndex: number) {
  const rank = rankIndex + 1
  if (rank === 1) return 'topic-preview__rank-num--1'
  if (rank === 2) return 'topic-preview__rank-num--2'
  if (rank === 3) return 'topic-preview__rank-num--3'
  return 'topic-preview__rank-num--rest'
}

function handleViewMore() {
  router.push({
    name: 'CommunityTopicRank'
  })
}
function handleTopicClick(topicKey: string) {
  router.push({
    name: 'CommunityTopic',
    params: {
      topicKey
    }
  })
}

defineExpose({
  /** 重新拉取当前 limit 下的话题热榜（父组件可通过 ref 调用） */
  refresh: send
})
</script>

<template>
  <div
    v-if="topicList.length > 0"
    class="topic-preview-wrapper mb-16px"
    :class="bordered && 'topic-preview-wrapper--bordered'"
  >
    <div v-if="title" class="topic-preview__title text-body-3b color-text-950 mb-12px">
      {{ title }}
    </div>

    <template v-if="loading">
      <div class="flex flex-col gap-8px">
        <div
          v-for="rowIndex in limit"
          :key="rowIndex"
          class="flex items-center gap-8px min-h-32px"
        >
          <Skeleton.Text v-if="showRank" class="w-24px shrink-0" font="text-caption-1b" />
          <Skeleton.Paragraph class="min-w-0 flex-1" font="text-body-3" row="1" />
          <Skeleton.Text class="w-48px shrink-0" font="text-caption-1" />
        </div>
      </div>
    </template>

    <ul
      v-else
      class="topic-preview__list list-none m-0 p-0 flex flex-col gap-8px"
    >
      <template v-if="pinnedList.length > 0">
        <li
          v-for="item in pinnedList"
          :key="item.topicKey"
          class="topic-preview__row flex items-center gap-8px min-h-32px"
          @click="handleTopicClick(item.topicKey)"
        >
          <span
            class="topic-preview__rank-pin text-caption-2 shrink-0 tabular-nums"
          >
            {{ $t('community.pin') }}
          </span>
          <span class="topic-preview__topic text-body-3 color-text-950 min-w-0 flex-1 truncate">
            #{{ item.topicName }}
          </span>
          <span class="text-caption-1 color-text-500 shrink-0">
            {{ formatTopicHeatScore(Number(item.heatScore)) }}
          </span>
        </li>
      </template>
      <li
        v-for="(item, index) in rankList"
        :key="item.topicKey"
        class="topic-preview__row flex items-center gap-8px min-h-32px"
        @click="handleTopicClick(item.topicKey)"
      >
        <span
          v-if="showRank"
          class="topic-preview__rank-num text-body-3 shrink-0 tabular-nums"
          :class="rankNumClass(Number(index))"
        >
          {{ Number(index) + 1 }}
        </span>
        <span class="topic-preview__topic text-body-3 color-text-950 min-w-0 flex-1 truncate">
          #{{ item.topicName }}
        </span>
        <span class="text-caption-1 color-text-500 shrink-0">
          {{ formatTopicHeatScore(Number(item.heatScore)) }}
        </span>
      </li>
    </ul>

    <div
      v-if="!loading && showViewMoreLink"
      class="mt-12px"
    >
      <button
        type="button"
        class="topic-preview__more text-caption-1 color-text-brand-1 cursor-pointer border-none bg-transparent p-0"
        @click="handleViewMore"
      >
        {{ $t('community.viewMore') }}
      </button>
    </div>
  </div>
</template>

<style scoped lang="less">
.topic-preview-wrapper {
  padding: 16px;
}

.topic-preview-wrapper--bordered {
  border: 1px solid var(--v-border-200);
}
.topic-preview__row {
  cursor: pointer;
}
.topic-preview__rank-pin {
  background-color: var(--v-bg-brand-1-light);
  color: var(--v-text-brand-1);
  padding: 4px 6px;
}
.topic-preview__topic {
  transition: color 0.3s ease;
  &:hover {
    color: var(--v-text-brand-1) !important;
  }
}

.topic-preview__rank-num {
  min-width: 16px;
  text-align: left;
}

.topic-preview__rank-num--1 {
  color: var(--v-state-error-500);
}

.topic-preview__rank-num--2 {
  color: var(--v-state-yellow-600);
}

.topic-preview__rank-num--3 {
  color: var(--v-state-warning-600);
}

.topic-preview__rank-num--rest {
  color: var(--v-text-600);
}
</style>
