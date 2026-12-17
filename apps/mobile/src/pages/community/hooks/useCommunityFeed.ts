import type { Ref } from 'vue'
import { api_getPagePost, api_getPinedPost, api_pageFollow } from '@valulu/api/community'
import { StorageKeyType } from '@valulu/enums'
import { useUserStore } from '@/stores/user'
import { VUniStorage } from '@/utils/storage'

export type CommunityFeedType = 'home' | 'featured' | 'follow'
export type CommunitySortMode = 'latest' | 'hot'

const PAGE_SIZE = 10

function ensureGuestUuid() {
  const existing = VUniStorage.get(StorageKeyType.USER_UUID)
  if (existing) return existing
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`
  VUniStorage.set(StorageKeyType.USER_UUID, id)
  return id
}

interface RefreshBarExpose {
  getNewPostCount: () => Promise<void>
}

interface UseCommunityFeedOptions {
  feedType: CommunityFeedType
  sortMode?: Ref<CommunitySortMode>
  active?: Ref<boolean>
  refreshBarRef?: Ref<RefreshBarExpose | null>
}

export function useCommunityFeed(options: UseCommunityFeedOptions) {
  const userStore = useUserStore()
  const postList = ref<any[]>([])
  const pinedPostList = ref<any[]>([])
  const cursor = ref('')
  const timeCursor = ref('')
  const page = ref(1)
  const loading = ref(false)
  const moreLoading = ref(false)
  const noMore = ref(false)
  const initialized = ref(false)

  const sortMode = options.sortMode ?? ref<CommunitySortMode>('latest')
  const isFollow = computed(() => options.feedType === 'follow')
  const isFeatured = computed(() => options.feedType === 'featured')

  const topPost = computed(() => {
    if (!postList.value.length) return {}
    return postList.value.find((item: any) => item.topWeight === 0) ?? postList.value[0]
  })

  const showRefreshBar = computed(() => postList.value.length > 0 && !isFollow.value)

  function getPagePostParams() {
    if (isFollow.value) {
      return {
        timeCursor: timeCursor.value,
        pageSize: PAGE_SIZE
      }
    }
    if (sortMode.value === 'hot') {
      return {
        size: PAGE_SIZE,
        page: page.value,
        sortMode: sortMode.value
      }
    }
    return {
      cursor: cursor.value,
      timeCursor: timeCursor.value,
      size: PAGE_SIZE
    }
  }

  function attachGuestUuid(payload: Record<string, unknown>) {
    if (!userStore.isLogin) {
      payload.clientUuid = ensureGuestUuid()
    }
    if (isFeatured.value) {
      payload.featured = true
    }
    return payload
  }

  async function fetchPagePost() {
    moreLoading.value = true
    try {
      const params = attachGuestUuid({ ...getPagePostParams() })
      const res = isFollow.value
        ? await api_pageFollow(params)
        : await api_getPagePost(params)
      const list = isFollow.value
        ? (Array.isArray((res as any)?.list) ? (res as any).list : (res as any)?.data?.list ?? [])
        : (Array.isArray(res) ? res : (res as any)?.data ?? [])
      const rows = Array.isArray(list) ? list : []

      if (rows.length) {
        const last = rows[rows.length - 1]
        cursor.value = last.postCode
        timeCursor.value = last.publishTime
        rows.forEach((item: any) => {
          if (!postList.value.some((row: any) => row.postCode === item.postCode)) {
            postList.value.push(item)
          }
        })
        if (rows.length < PAGE_SIZE) {
          noMore.value = true
        }
      } else {
        noMore.value = true
      }
    } finally {
      loading.value = false
      moreLoading.value = false
    }
  }

  async function fetchPinedPost() {
    if (isFollow.value) return
    const res = await api_getPinedPost(attachGuestUuid({}))
    pinedPostList.value = Array.isArray(res) ? res : (res as any)?.data ?? []
  }

  let refreshTimer: ReturnType<typeof setInterval> | null = null
  const refreshBarRef = options.refreshBarRef ?? ref<RefreshBarExpose | null>(null)

  function startRefreshTimer() {
    stopRefreshTimer()
    if (isFollow.value || sortMode.value === 'hot') return
    refreshTimer = setInterval(() => {
      void refreshBarRef.value?.getNewPostCount()
    }, 10000)
  }

  function stopRefreshTimer() {
    if (!refreshTimer) return
    clearInterval(refreshTimer)
    refreshTimer = null
  }

  async function reload() {
    cursor.value = ''
    timeCursor.value = ''
    postList.value = []
    noMore.value = false
    page.value = 1
    loading.value = true

    if (sortMode.value === 'hot') {
      stopRefreshTimer()
    } else {
      startRefreshTimer()
    }
    if (!isFollow.value) {
      await fetchPinedPost()
    }
    await fetchPagePost()

    if (!isFollow.value && pinedPostList.value.length) {
      const merged = [...pinedPostList.value]
      postList.value.forEach((item: any) => {
        if (!merged.some((row: any) => row.postCode === item.postCode)) {
          merged.push(item)
        }
      })
      postList.value = merged
    }

    initialized.value = true
  }

  async function loadMore() {
    if (moreLoading.value || noMore.value || loading.value) return
    if (sortMode.value === 'hot') {
      page.value++
    }
    await fetchPagePost()
  }

  function handleSortChange(mode: CommunitySortMode) {
    if (sortMode.value === mode) return
    sortMode.value = mode
    reload()
  }

  function removePost(postCode: string) {
    postList.value = postList.value.filter((item: any) => item.postCode !== postCode)
  }

  function updatePostFeatured(postCode: string, featured: boolean) {
    const target = postList.value.find((item: any) => item.postCode === postCode)
    if (target) target.featured = featured ? 1 : 0
  }

  function updateFollowFlag(userId: string, followFlag: boolean) {
    postList.value.forEach((item: any) => {
      if (item.author?.userId === userId) {
        item.followFlag = followFlag
      }
    })
  }

  watch(
    () => options.active?.value,
    active => {
      if (active === false) {
        stopRefreshTimer()
        return
      }
      if (active && !initialized.value) {
        void reload()
        return
      }
      if (active && sortMode.value !== 'hot' && !isFollow.value) {
        startRefreshTimer()
      }
    },
    { immediate: true }
  )

  onBeforeUnmount(() => {
    stopRefreshTimer()
  })

  return {
    postList,
    loading,
    moreLoading,
    noMore,
    topPost,
    showRefreshBar,
    sortMode,
    reload,
    loadMore,
    handleSortChange,
    removePost,
    updatePostFeatured,
    updateFollowFlag,
    startRefreshTimer,
    stopRefreshTimer
  }
}
