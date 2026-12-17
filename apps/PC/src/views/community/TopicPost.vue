<script setup lang="ts">
import type { TopicInfo } from '@valulu/api/community'
import type { CommunityPostListBrowseExpose } from './hook/useCommunityBrowseCache'
import type { CommunityBrowseListScrollPayload } from '@/types/community-browse-cache'
import { api_getTopicInfo, api_getTopicRelatedPosts } from '@valulu/api/community'
import { useRequest } from 'alova/client'
import { onBeforeRouteLeave } from 'vue-router'
import { useAppStore } from '@/stores/app'
import { useCommunityStore } from '@/stores/community'
import { useUserStore } from '@/stores/user'
import { showLoginDialog } from '@/utils/alova'
import ArticleEdit from './components/ArticleEdit/index.vue'
import PostDialog from './components/PostDialog.vue'
import PostList from './components/PostList.vue'
import { useCommunityBrowseCache } from './hook/useCommunityBrowseCache'
import { formatTopicHeatScore } from './hook/useTopicMention'
import { bumpPostTimeIfBeforeApril23 } from './utils'

const PAGE_SIZE = 10

const appStore = useAppStore()
const userStore = useUserStore()
const communityStore = useCommunityStore()
const browseCache = useCommunityBrowseCache()
const route = useRoute()
const router = useRouter()

const topicKey = computed(() => String(route.params.topicKey ?? ''))

const topicInfo = ref<TopicInfo | null>(null)
const topicLoading = ref(false)

const postList = ref<any[]>([])
const pageLoading = ref(true)
const moreLoading = ref(false)
const noMore = ref(false)
const page = ref(1)
const sortMode = ref<'latest' | 'hot'>('hot')

const postDialogRef = useTemplateRef<InstanceType<typeof PostDialog>>('postDialog')
const articleEditRef = useTemplateRef<InstanceType<typeof ArticleEdit>>('articleEdit')
const postListRef = useTemplateRef<InstanceType<typeof PostList>>('postList')

const skipTopicKeyWatchOnce = ref(false)
const skipSortWatchOnce = ref(false)
let topicBrowseScrollToRestore: CommunityBrowseListScrollPayload | null = null

const restoredTopicCache = browseCache.tryConsumeTopicRestore(route)
if (restoredTopicCache) {
  skipTopicKeyWatchOnce.value = true
  skipSortWatchOnce.value = true
  browseCache.applyTopicCacheToRefs(
    { postList, page, noMore, sortMode, topicInfo },
    restoredTopicCache
  )
  pageLoading.value = false
  moreLoading.value = false
  topicLoading.value = false
  topicBrowseScrollToRestore = restoredTopicCache.scroll
}

const composePresetTopic = computed(() => {
  if (!topicInfo.value || !topicKey.value) return null
  return { topicKey: topicKey.value, topicName: topicInfo.value.topicName }
})

function formatDiscussionCount(count: number) {
  return $b(count).toFormatKMB({ decimalPlaces: 0 })
}

function normalizeTopicPostsPayload(res: any): any[] {
  const raw = res?.data ?? res
  if (Array.isArray(raw)) return raw
  if (Array.isArray(raw?.list)) return raw.list
  if (Array.isArray(raw?.records)) return raw.records
  return []
}

const postsQuery = computed(() => ({
  topicKey: topicKey.value,
  sort: sortMode.value,
  page: page.value,
  size: PAGE_SIZE
}))

const { send: fetchTopicInfo } = useRequest(
  () => api_getTopicInfo({ topicKey: topicKey.value }),
  { immediate: false }
).onSuccess((res: any) => {
  topicLoading.value = false
  topicInfo.value = res?.data ?? null
}).onError(() => {
  topicLoading.value = false
  topicInfo.value = null
})

const { send: fetchTopicPosts } = useRequest(
  () => api_getTopicRelatedPosts(postsQuery.value),
  { immediate: false }
).onSuccess((res: any) => {
  const append = moreLoading.value
  pageLoading.value = false
  moreLoading.value = false
  const list = normalizeTopicPostsPayload(res)
  list.forEach(bumpPostTimeIfBeforeApril23)
  if (append) {
    list.forEach((item: any) => {
      if (!postList.value.some((row: any) => row.postCode === item.postCode)) {
        postList.value.push(item)
      }
    })
  } else {
    postList.value = list
  }
  if (!list.length || list.length < PAGE_SIZE) {
    noMore.value = true
  }
}).onError(() => {
  pageLoading.value = false
  moreLoading.value = false
})

function loadTopicAndPosts() {
  if (!topicKey.value) return
  topicLoading.value = true
  topicInfo.value = null
  page.value = 1
  postList.value = []
  noMore.value = false
  pageLoading.value = true
  fetchTopicInfo()
  fetchTopicPosts()
}

function handleLoadMore() {
  if (moreLoading.value || noMore.value || pageLoading.value) return
  moreLoading.value = true
  page.value += 1
  fetchTopicPosts()
}

async function handleRefresh() {
  communityStore.clearTopicBrowseCache()
  page.value = 1
  postList.value = []
  noMore.value = false
  pageLoading.value = true
  topicLoading.value = true
  await fetchTopicInfo()
  await fetchTopicPosts()
}

function goBack() {
  router.back()
}

function handleJoinDiscussion() {
  if (!userStore.isLogin) {
    showLoginDialog()
    return
  }
  postDialogRef.value?.open()
}

function handleRelay(info: any) {
  postDialogRef.value?.open(null, info)
}

function handlePostPublishSuccess() {
  handleRefresh().then()
}

function handleOpenArticleEdit() {
  articleEditRef.value?.open()
}

watch(topicKey, () => {
  if (skipTopicKeyWatchOnce.value) {
    skipTopicKeyWatchOnce.value = false
    return
  }
  communityStore.clearTopicBrowseCache()
  loadTopicAndPosts()
}, { immediate: true })

watch(sortMode, () => {
  if (skipSortWatchOnce.value) {
    skipSortWatchOnce.value = false
    return
  }
  if (!topicKey.value) return
  page.value = 1
  postList.value = []
  noMore.value = false
  pageLoading.value = true
  fetchTopicPosts()
})

onBeforeRouteLeave(async to => {
  if (browseCache.shouldSaveBrowseOnLeave(to)) {
    communityStore.setTopicBrowseCache({
      topicKey: topicKey.value,
      postList: [...postList.value],
      page: page.value,
      noMore: noMore.value,
      sortMode: sortMode.value,
      topicInfo: topicInfo.value,
      scroll: await browseCache.captureScroll(postListRef.value as CommunityPostListBrowseExpose | undefined)
    })
    communityStore.setTopicBrowseRestoreIntent(true)
  } else {
    communityStore.clearTopicBrowseCache()
  }
})

onMounted(() => {
  if (topicBrowseScrollToRestore) {
    const scroll = topicBrowseScrollToRestore
    topicBrowseScrollToRestore = null
    browseCache.restoreScroll(postListRef.value as CommunityPostListBrowseExpose | undefined, scroll)
  }
})
</script>

<template>
  <div class="community-topic-post-wrapper flex h-100% min-h-0 flex-col">
    <div class="go-back color-text-950 text-body-1b flex shrink-0 items-center gap-16px p-16px">
      <v-svg-icon
        icon="LineArrowLeftLarge1"
        size="24px"
        :color="appStore.semanticColor.icon['950']"
        class="cursor-pointer"
        @click="goBack"
      />
      {{ $t('community.topicRankPageTitle') }}
    </div>

    <div class="topic-post-list min-h-0 flex-1">
      <PostList
        v-if="topicKey"
        ref="postList"
        :page-loading="pageLoading"
        :more-loading="moreLoading"
        :post-list="postList"
        :no-more="noMore"
        @load-more="handleLoadMore"
        @relay="handleRelay"
        @refresh="handleRefresh"
      >
        <template #extra>
          <div class="topic-post-header pb-16px">
            <template v-if="topicLoading">
              <div class="flex flex-col gap-12px px-16px">
                <div class="h-24px max-w-420px rounded-4px bg-[var(--v-bg-200)]" />
                <div class="h-16px max-w-280px rounded-4px bg-[var(--v-bg-200)]" />
              </div>
            </template>
            <template v-else-if="topicInfo">
              <div class="text-body-1b color-text-950 mb-12px break-words truncate px-16px">
                #{{ topicInfo.topicName }}
              </div>
              <div class="mb-16px flex flex-wrap items-center gap-8px text-caption-1 color-text-500 px-16px">
                <span v-if="topicInfo.isPinned || topicInfo.hotRank" class="topic-rank-pin-icon text-caption-2b">
                  {{ topicInfo.isPinned ? $t('community.pin') : topicInfo.hotRank ? `TOP ${topicInfo.hotRank}` : '' }}
                </span>
                <span>{{ $t('community.topicHeatScoreLabel') }}</span>
                <span class="text-body-3 color-text-950">{{ formatTopicHeatScore(Number(topicInfo.heatScore)) }}</span>
                <span class="color-text-300">·</span>
                <span>{{ $t('community.topicDiscussionLabel') }}</span>
                <span class="text-body-3 color-text-950">{{ formatDiscussionCount(Number(topicInfo.discussionCount)) }}</span>
              </div>
              <t-button
                theme="primary"
                style="margin-left: 16px; margin-bottom: 16px;"
                class="mb-16px flex w-min-116px items-center justify-center gap-12px"
                @click="handleJoinDiscussion"
              >
                <v-svg-icon
                  icon="Topic"
                  size="20px"
                  :fixed-color="false"
                  :color="appStore.semanticColor.icon['static-0']"
                />
                {{ $t('community.topicJoinDiscussion') }}
              </t-button>
              <t-tabs v-model="sortMode" class="topic-post-sort-tabs">
                <t-tab-panel value="hot" :label="$t('community.hottest')" />
                <t-tab-panel value="latest" :label="$t('community.newest')" />
              </t-tabs>
            </template>
          </div>
        </template>
      </PostList>
    </div>

    <PostDialog
      ref="postDialog"
      :preset-topic="composePresetTopic"
      @success="handlePostPublishSuccess"
      @open-article-edit="handleOpenArticleEdit"
    />
    <ArticleEdit ref="articleEdit" :preset-topic="composePresetTopic" @close="handleRefresh" />
  </div>
</template>

<style scoped lang="less">
@import '@/styles/mixin.less';

.community-topic-post-wrapper {
  :deep(.topic-post-sort-tabs .t-tabs__nav-wrap) {
    justify-content: flex-start;
  }
  .go-back {
    border-bottom: 1px solid var(--v-border-200);
  }
  .topic-rank-pin-icon {
    padding: 4px 8px;
    background-color: var(--v-bg-brand-1-light);
    color: var(--v-text-brand-1);
  }
}
</style>
