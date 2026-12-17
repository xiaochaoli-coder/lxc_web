import type { Ref } from 'vue'
import type { RouteLocationNormalizedLoaded } from 'vue-router'
import type { CommunityPostListBrowseExpose } from './useCommunityBrowseCache'
import type { CommunityFeedbackBrowseCache, CommunityPersonalBrowseCache } from '@/types/community-browse-cache'
import { api_getFeedbackList, api_getFeedbackTopicList, api_getPersonalFeedbackList } from '@valulu/api/community'
import { useRequest } from 'alova/client'
import { onBeforeRouteLeave } from 'vue-router'
import { useCommunityStore } from '@/stores/community'
import { useCommunityBrowseCache } from './useCommunityBrowseCache'

export interface FeedbackTopic {
  id: string | number
  name: string
}

export interface FeedbackPostListStateRefs {
  postList: Ref<any[]>
  pageLoading: Ref<boolean>
  moreLoading: Ref<boolean>
  noMore: Ref<boolean>
}

export type FeedbackPostListCacheMode = 'feedback-page' | 'personal'

export interface UseFeedbackPostListOptions {
  /** 反馈列表页用 feedbackBrowseCache；个人页「我的反馈」Tab 用 personalBrowseCache */
  cacheMode?: FeedbackPostListCacheMode
  postListRef?: Ref<CommunityPostListBrowseExpose | null | undefined>
  /** 追加到列表请求参数（如个人页仅查当前用户） */
  getExtraQuery?: () => Record<string, unknown>
  /** 与个人页等共享 postList / loading 状态 */
  listState?: FeedbackPostListStateRefs
}

const PAGE_SIZE = 10

function normalizeListPayload(res: any): any[] {
  const raw = res?.data ?? res
  if (Array.isArray(raw)) return raw
  if (Array.isArray(raw?.list)) return raw.list
  if (Array.isArray(raw?.records)) return raw.records
  return []
}

function normalizeFeedbackPost(item: any) {
  if (!item) return item
  const postCode = item.postCode ?? (item.id != null ? String(item.id) : undefined)
  return postCode ? { ...item, postCode } : item
}

export function useFeedbackPostList(options: UseFeedbackPostListOptions = {}) {
  const {
    cacheMode = 'feedback-page',
    postListRef,
    getExtraQuery,
    listState
  } = options

  const communityStore = useCommunityStore()
  const browseCache = useCommunityBrowseCache()

  const topicList = ref<FeedbackTopic[]>([])
  const currentTopicId = ref<string | number>('')
  const postList = listState?.postList ?? ref<any[]>([])
  const pageLoading = listState?.pageLoading ?? ref(true)
  const moreLoading = listState?.moreLoading ?? ref(false)
  const noMore = listState?.noMore ?? ref(false)
  const page = ref(1)

  const topicOptions = computed(() => {
    const dropdownOptions = topicList.value.map(item => ({
      content: item.name,
      value: item.id
    }))
    dropdownOptions.unshift({
      content: $t('community.allTopics'),
      value: ''
    })
    return dropdownOptions
  })

  const currentTopicName = computed(() => {
    const topic = topicOptions.value.find(item => item.value === currentTopicId.value)
    return topic?.content ?? ''
  })

  const listQuery = computed(() => ({
    topicId: currentTopicId.value,
    page: page.value,
    size: PAGE_SIZE,
    ...getExtraQuery?.()
  }))

  function clearBrowseCache() {
    if (cacheMode === 'personal') {
      communityStore.clearPersonalBrowseCache()
      return
    }
    communityStore.clearFeedbackBrowseCache()
  }

  const { send: fetchTopicList } = useRequest(
    () => api_getFeedbackTopicList(),
    { immediate: false }
  ).onSuccess((res: any) => {
    topicList.value = normalizeListPayload(res) as FeedbackTopic[]
  }).onError(() => {
    topicList.value = []
  })

  const { send: fetchFeedbackList } = useRequest(
    () => cacheMode === 'personal' ? api_getPersonalFeedbackList(listQuery.value) : api_getFeedbackList(listQuery.value),
    { immediate: false }
  ).onSuccess((res: any) => {
    const append = moreLoading.value
    pageLoading.value = false
    moreLoading.value = false
    const list = normalizeListPayload(res).map(normalizeFeedbackPost)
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

  async function loadTopicsAndList() {
    await fetchTopicList()
    await handleRefresh()
  }

  async function handleRefresh() {
    clearBrowseCache()
    page.value = 1
    postList.value = []
    noMore.value = false
    pageLoading.value = true
    await fetchFeedbackList()
  }

  function handleTopicChange(value: any) {
    if (currentTopicId.value === value.value) return
    currentTopicId.value = value.value ?? ''
    clearBrowseCache()
    handleRefresh().then()
  }

  function handleLoadMore() {
    if (moreLoading.value || noMore.value || pageLoading.value) return
    moreLoading.value = true
    page.value += 1
    fetchFeedbackList()
  }

  function applyFeedbackCacheToRefs(cache: CommunityFeedbackBrowseCache) {
    browseCache.applyFeedbackCacheToRefs(
      { postList, page, noMore, topicId: currentTopicId },
      cache
    )
  }

  function applyPersonalFeedbackCache(cache: Pick<CommunityPersonalBrowseCache, 'feedbackTopicId' | 'feedbackPage'>) {
    if (cache.feedbackTopicId != null) {
      currentTopicId.value = cache.feedbackTopicId
    }
    if (cache.feedbackPage != null) {
      page.value = cache.feedbackPage
    }
  }

  function getPersonalFeedbackCacheSlice(): Pick<CommunityPersonalBrowseCache, 'feedbackTopicId' | 'feedbackPage'> {
    return {
      feedbackTopicId: currentTopicId.value,
      feedbackPage: page.value
    }
  }

  function tryRestoreFromFeedbackPage(routePath: RouteLocationNormalizedLoaded) {
    const restored = browseCache.tryConsumeFeedbackRestore(routePath)
    if (!restored) return null
    applyFeedbackCacheToRefs(restored)
    pageLoading.value = false
    moreLoading.value = false
    return restored
  }

  async function initFeedbackPage(routePath: RouteLocationNormalizedLoaded) {
    const restored = tryRestoreFromFeedbackPage(routePath)
    if (restored) {
      await fetchTopicList()
      nextTick(() => {
        browseCache.restoreScroll(
          postListRef?.value as CommunityPostListBrowseExpose | undefined,
          restored.scroll
        )
      })
      return
    }
    await loadTopicsAndList()
  }

  function setupFeedbackPageRouteCache(postListComponentRef: Ref<CommunityPostListBrowseExpose | null | undefined>) {
    onBeforeRouteLeave(async to => {
      if (browseCache.shouldSaveBrowseOnLeave(to)) {
        communityStore.setFeedbackBrowseCache({
          topicId: currentTopicId.value,
          postList: [...postList.value],
          page: page.value,
          noMore: noMore.value,
          scroll: await browseCache.captureScroll(postListComponentRef.value ?? undefined)
        })
        communityStore.setFeedbackBrowseRestoreIntent(true)
      } else {
        communityStore.clearFeedbackBrowseCache()
      }
    })
  }

  if (cacheMode === 'feedback-page') {
    setupFeedbackPageRouteCache(postListRef ?? ref(null))
  }

  return {
    PAGE_SIZE,
    topicList,
    currentTopicId,
    postList,
    pageLoading,
    moreLoading,
    noMore,
    page,
    topicOptions,
    currentTopicName,
    fetchTopicList,
    fetchFeedbackList,
    loadTopicsAndList,
    handleRefresh,
    handleTopicChange,
    handleLoadMore,
    initFeedbackPage,
    applyPersonalFeedbackCache,
    getPersonalFeedbackCacheSlice,
    clearBrowseCache
  }
}
