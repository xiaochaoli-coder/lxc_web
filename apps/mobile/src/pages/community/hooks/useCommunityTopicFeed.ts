import type { TopicInfo } from '@valulu/api/community'
import type { Ref } from 'vue'
import { api_getTopicInfo, api_getTopicRelatedPosts } from '@valulu/api/community'

export type TopicSortMode = 'latest' | 'hot'

const PAGE_SIZE = 10

function normalizeTopicPostsPayload(res: any): any[] {
  const raw = res?.data ?? res
  if (Array.isArray(raw)) return raw
  if (Array.isArray(raw?.list)) return raw.list
  if (Array.isArray(raw?.records)) return raw.records
  return []
}

export function useCommunityTopicFeed(topicKey: Ref<string>) {
  const topicInfo = ref<TopicInfo | null>(null)
  const topicLoading = ref(false)
  const postList = ref<any[]>([])
  const loading = ref(false)
  const moreLoading = ref(false)
  const noMore = ref(false)
  const page = ref(1)
  const sortMode = ref<TopicSortMode>('hot')

  let topicRequestId = 0
  let postsRequestId = 0

  async function fetchTopicInfo() {
    if (!topicKey.value) return
    const requestId = ++topicRequestId
    const currentKey = topicKey.value
    topicLoading.value = true
    try {
      const res = await api_getTopicInfo({ topicKey: currentKey })
      if (requestId !== topicRequestId || currentKey !== topicKey.value) return
      topicInfo.value = res?.data ?? res ?? null
    } catch {
      if (requestId !== topicRequestId || currentKey !== topicKey.value) return
      topicInfo.value = null
    } finally {
      if (requestId === topicRequestId && currentKey === topicKey.value) {
        topicLoading.value = false
      }
    }
  }

  async function fetchTopicPosts(append = false) {
    if (!topicKey.value) return
    const requestId = ++postsRequestId
    const currentKey = topicKey.value
    const currentSort = sortMode.value
    const currentPage = page.value

    if (append) {
      moreLoading.value = true
    } else {
      loading.value = true
    }
    try {
      const res = await api_getTopicRelatedPosts({
        topicKey: currentKey,
        sort: currentSort,
        page: currentPage,
        size: PAGE_SIZE
      })
      if (
        requestId !== postsRequestId
        || currentKey !== topicKey.value
        || currentSort !== sortMode.value
        || currentPage !== page.value
      ) {
        return
      }

      const list = normalizeTopicPostsPayload(res)
      if (append) {
        list.forEach((item: any) => {
          if (!postList.value.some((row: any) => row.postCode === item.postCode)) {
            postList.value.push(item)
          }
        })
      } else {
        postList.value = list
      }
      noMore.value = !list.length || list.length < PAGE_SIZE
    } finally {
      if (
        requestId === postsRequestId
        && currentKey === topicKey.value
        && currentSort === sortMode.value
      ) {
        loading.value = false
        moreLoading.value = false
      }
    }
  }

  async function reload() {
    if (!topicKey.value) return
    page.value = 1
    postList.value = []
    noMore.value = false
    await Promise.all([
      fetchTopicInfo(),
      fetchTopicPosts(false)
    ])
  }

  async function loadMore() {
    if (moreLoading.value || noMore.value || loading.value) return
    page.value += 1
    await fetchTopicPosts(true)
  }

  function handleSortChange(mode: TopicSortMode) {
    if (sortMode.value === mode) return
    sortMode.value = mode
    page.value = 1
    postList.value = []
    noMore.value = false
    loading.value = true
    void fetchTopicPosts(false)
  }

  watch(topicKey, () => {
    sortMode.value = 'hot'
    void reload()
  }, { immediate: true })

  return {
    topicInfo,
    topicLoading,
    postList,
    loading,
    moreLoading,
    noMore,
    sortMode,
    reload,
    loadMore,
    handleSortChange
  }
}
