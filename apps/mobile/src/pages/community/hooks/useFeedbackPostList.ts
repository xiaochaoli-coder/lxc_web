import type { Ref } from 'vue'
import { api_getFeedbackList, api_getFeedbackTopicList } from '@valulu/api/community'
import { useRequest } from 'alova/client'

export interface FeedbackTopic {
  id: string | number
  name: string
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

interface UseFeedbackPostListOptions {
  active: Ref<boolean>
}

export function useFeedbackPostList(options: UseFeedbackPostListOptions) {
  const topicList = ref<FeedbackTopic[]>([])
  const currentTopicId = ref<string | number>('')
  const postList = ref<any[]>([])
  const loading = ref(false)
  const moreLoading = ref(false)
  const noMore = ref(false)
  const page = ref(1)

  let listRequestId = 0

  const topicFilterOptions = computed(() => {
    const items: Array<{ label: string, value: string | number }> = [
      { label: $t('community.allTopics'), value: '' }
    ]
    topicList.value.forEach(item => {
      items.push({ label: item.name, value: item.id })
    })
    return items
  })

  const { send: fetchTopicList } = useRequest(
    () => api_getFeedbackTopicList(),
    { immediate: false }
  ).onSuccess((res: any) => {
    topicList.value = normalizeListPayload(res) as FeedbackTopic[]
  }).onError(() => {
    topicList.value = []
  })

  async function fetchFeedbackList(append = false) {
    const requestId = ++listRequestId
    const currentPage = page.value
    const topicId = currentTopicId.value

    if (append) {
      moreLoading.value = true
    } else {
      loading.value = true
    }

    try {
      const res = await api_getFeedbackList({
        topicId,
        page: currentPage,
        size: PAGE_SIZE
      })
      if (
        requestId !== listRequestId
        || currentPage !== page.value
        || topicId !== currentTopicId.value
      ) {
        return
      }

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
      noMore.value = !list.length || list.length < PAGE_SIZE
    } finally {
      if (
        requestId === listRequestId
        && currentPage === page.value
        && topicId === currentTopicId.value
      ) {
        loading.value = false
        moreLoading.value = false
      }
    }
  }

  async function reload() {
    page.value = 1
    postList.value = []
    noMore.value = false
    await fetchFeedbackList(false)
  }

  async function loadMore() {
    if (moreLoading.value || noMore.value || loading.value) return
    page.value += 1
    await fetchFeedbackList(true)
  }

  function handleTopicChange(topicId: string | number) {
    if (currentTopicId.value === topicId) return
    currentTopicId.value = topicId
    void reload()
  }

  async function initPage() {
    loading.value = true
    try {
      await fetchTopicList()
      await reload()
    } catch {
      loading.value = false
    }
  }

  let initialized = false

  watch(
    () => options.active.value,
    isActive => {
      if (isActive && !initialized) {
        initialized = true
        void initPage()
      }
    },
    { immediate: true }
  )

  return {
    topicFilterOptions,
    currentTopicId,
    postList,
    loading,
    noMore,
    reload,
    loadMore,
    handleTopicChange
  }
}
