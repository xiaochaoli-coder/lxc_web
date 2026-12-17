import type { Dialog } from '@wot-ui/ui/components/wd-dialog/types'
import type { Toast } from '@wot-ui/ui/components/wd-toast/types'
import type { Ref } from 'vue'
import {
  api_follow,
  api_getFeedbackTopicList,
  api_getPersonalFeedbackList,
  api_getPostPageMe,
  api_getProfilePinnedPost,
  api_getUserInfo,
  api_unfollow
} from '@valulu/api/community'
import { PostType, StorageKeyType } from '@valulu/enums'
import { useRequest } from 'alova/client'
import { useUserStore } from '@/stores/user'
import { VUniStorage } from '@/utils/storage'

export const PersonalTab = {
  ALL: 1,
  IMG_TEXT: 2,
  FORWARD: 3,
  VIDEO: 4,
  DRAFT: 5,
  FEEDBACK: 6
} as const

export type PersonalTabValue = typeof PersonalTab[keyof typeof PersonalTab]

const PAGE_SIZE = 10

function ensureGuestUuid() {
  const existing = VUniStorage.get(StorageKeyType.USER_UUID)
  if (existing) return existing
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`
  VUniStorage.set(StorageKeyType.USER_UUID, id)
  return id
}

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

interface UsePersonalPageOptions {
  userId: Ref<string>
  isSelf: Ref<boolean>
  toast: Toast
  dialog: Dialog
}

export function usePersonalPage(options: UsePersonalPageOptions) {
  const userStore = useUserStore()
  const router = useRouter()
  const { toast, dialog } = options

  const currentTab = ref<PersonalTabValue>(PersonalTab.ALL)
  const userInfo = ref<any>(null)
  const postList = ref<any[]>([])
  const pinnedPostList = ref<any[]>([])
  const loading = ref(false)
  const noMore = ref(false)
  const cursor = ref('')
  const timeCursor = ref('')
  const page = ref(1)

  const topicList = ref<Array<{ id: string | number, name: string }>>([])
  const currentTopicId = ref<string | number>('')

  let listRequestId = 0
  let userInfoRequestId = 0

  const tabOptions = computed(() => {
    const items: Array<{ value: PersonalTabValue, label: string }> = [
      { value: PersonalTab.ALL, label: $t('community.all') },
      { value: PersonalTab.IMG_TEXT, label: $t('community.imgText') },
      { value: PersonalTab.FORWARD, label: $t('community.forward') },
      { value: PersonalTab.VIDEO, label: $t('community.video') }
    ]
    if (options.isSelf.value) {
      items.push({ value: PersonalTab.DRAFT, label: $t('community.draft') })
      items.push({ value: PersonalTab.FEEDBACK, label: $t('community.feedback') })
    }
    return items
  })

  const topicFilterOptions = computed(() => {
    const items: Array<{ label: string, value: string | number }> = [
      { label: $t('community.allTopics'), value: '' }
    ]
    topicList.value.forEach(item => {
      items.push({ label: item.name, value: item.id })
    })
    return items
  })

  const isFeedbackTab = computed(() => currentTab.value === PersonalTab.FEEDBACK)

  const { send: fetchTopicList } = useRequest(
    () => api_getFeedbackTopicList(),
    { immediate: false }
  ).onSuccess((res: any) => {
    topicList.value = normalizeListPayload(res) as Array<{ id: string | number, name: string }>
  }).onError(() => {
    topicList.value = []
  })

  async function fetchUserInfo() {
    const targetUserId = options.userId.value
    if (!targetUserId) return
    const requestId = ++userInfoRequestId
    try {
      const res = await api_getUserInfo(targetUserId)
      if (requestId !== userInfoRequestId) return
      userInfo.value = res
    } catch {
      if (requestId !== userInfoRequestId) return
      userInfo.value = null
    }
  }

  async function fetchPinnedPosts() {
    if (!options.userId.value || currentTab.value === PersonalTab.DRAFT) {
      pinnedPostList.value = []
      return
    }
    try {
      const params: Record<string, string> = {
        authorId: options.isSelf.value ? userStore.userInfo?.id ?? '' : options.userId.value
      }
      if (!userStore.isLogin && !options.isSelf.value) {
        params.clientUuid = ensureGuestUuid()
      }
      const res = await api_getProfilePinnedPost(params)
      pinnedPostList.value = normalizeListPayload(res)
    } catch {
      pinnedPostList.value = []
    }
  }

  async function fetchPosts(append = false) {
    const requestId = ++listRequestId
    const tab = currentTab.value

    if (!append) {
      loading.value = true
    }

    try {
      const params: Record<string, unknown> = {
        cursor: append ? cursor.value : '',
        timeCursor: append ? timeCursor.value : '',
        size: PAGE_SIZE,
        draftFlag: tab === PersonalTab.DRAFT ? 1 : 0,
        forwardFlag: tab === PersonalTab.FORWARD ? 1 : 0,
        postType: tab === PersonalTab.IMG_TEXT
          ? PostType.TEXT_IMG
          : tab === PersonalTab.VIDEO
            ? PostType.VIDEO
            : '',
        authorId: options.isSelf.value ? '' : options.userId.value
      }
      if (!options.isSelf.value && !userStore.isLogin) {
        params.clientUuid = ensureGuestUuid()
      }

      const list = normalizeListPayload(await api_getPostPageMe(params))
      if (requestId !== listRequestId || tab !== currentTab.value) return

      if (list.length) {
        const last = list[list.length - 1]
        cursor.value = last.postCode
        timeCursor.value = last.publishTime
        if (append) {
          list.forEach((item: any) => {
            if (!postList.value.some((row: any) => row.postCode === item.postCode)) {
              postList.value.push(item)
            }
          })
        } else {
          postList.value = list
        }
      }
      noMore.value = !list.length || list.length < PAGE_SIZE
    } finally {
      if (requestId === listRequestId) {
        loading.value = false
      }
    }
  }

  async function fetchPersonalFeedback(append = false) {
    const requestId = ++listRequestId
    const currentPage = page.value
    const topicId = currentTopicId.value

    if (!append) {
      loading.value = true
    }

    try {
      const res = await api_getPersonalFeedbackList({
        topicId,
        page: currentPage,
        size: PAGE_SIZE,
        authorId: userStore.userInfo?.id
      })
      if (
        requestId !== listRequestId
        || currentPage !== page.value
        || topicId !== currentTopicId.value
        || currentTab.value !== PersonalTab.FEEDBACK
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
      if (requestId === listRequestId && currentTab.value === PersonalTab.FEEDBACK) {
        loading.value = false
      }
    }
  }

  async function reload() {
    listRequestId++
    page.value = 1
    postList.value = []
    pinnedPostList.value = []
    cursor.value = ''
    timeCursor.value = ''
    noMore.value = false
    loading.value = true

    try {
      if (isFeedbackTab.value && options.isSelf.value) {
        if (!topicList.value.length) {
          await fetchTopicList()
        }
        await fetchPersonalFeedback(false)
        return
      }

      await fetchPinnedPosts()
      await fetchPosts(false)
      if (currentTab.value !== PersonalTab.DRAFT && pinnedPostList.value.length) {
        const merged = [...pinnedPostList.value]
        postList.value.forEach((item: any) => {
          if (!merged.some((row: any) => row.postCode === item.postCode)) {
            merged.push(item)
          }
        })
        postList.value = merged
      }
    } catch {
      loading.value = false
    }
  }

  async function loadMore() {
    if (loading.value || noMore.value) return

    if (isFeedbackTab.value && options.isSelf.value) {
      page.value += 1
      await fetchPersonalFeedback(true)
      return
    }

    await fetchPosts(true)
  }

  function handleTabChange(tab: PersonalTabValue) {
    if (currentTab.value === tab) return
    currentTab.value = tab
    currentTopicId.value = ''
    void reload()
  }

  function handleFeedbackTopicChange(topicId: string | number) {
    if (currentTopicId.value === topicId) return
    currentTopicId.value = topicId
    page.value = 1
    postList.value = []
    noMore.value = false
    void fetchPersonalFeedback(false)
  }

  const { loading: followLoading, send: follow } = useRequest(
    () => api_follow({ followeeId: userInfo.value?.userId }),
    { immediate: false }
  ).onSuccess(() => {
    if (userInfo.value) {
      userInfo.value.followFlag = true
      userInfo.value.fansCount = Number(userInfo.value.fansCount ?? 0) + 1
    }
    toast.success($t('community.followSuccess'))
  })

  const { loading: unfollowLoading, send: unfollow } = useRequest(
    () => api_unfollow({ followeeId: userInfo.value?.userId }),
    { immediate: false }
  ).onSuccess(() => {
    if (userInfo.value) {
      userInfo.value.followFlag = false
      userInfo.value.fansCount = Math.max(0, Number(userInfo.value.fansCount ?? 0) - 1)
    }
    toast.success($t('community.unfollowSuccess'))
  })

  async function handleFollowToggle() {
    if (!userStore.isLogin || !userInfo.value) return
    if (userInfo.value.followFlag) {
      try {
        await dialog.confirm({
          title: $t('community.unfollow'),
          msg: $t('community.unfollowTip', { username: userInfo.value.username }),
          confirmButtonText: $t('community.cancelFollow'),
          cancelButtonText: $t('common.cancel')
        })
        await unfollow()
      } catch {
        // cancelled
      }
      return
    }
    await follow()
  }

  function openFollowPage(tab: 'follow' | 'fans') {
    if (!options.userId.value) return
    router.push({
      path: '/pages/community/Follow',
      query: {
        userId: options.userId.value,
        tab,
        name: userInfo.value?.username ?? ''
      }
    })
  }

  function handleFollowersClick() {
    openFollowPage('fans')
  }

  function handleFollowingClick() {
    openFollowPage('follow')
  }

  watch(
    () => options.userId.value,
    (userId, prevUserId) => {
      if (!userId) return
      if (userId !== prevUserId) {
        userInfo.value = null
      }
      currentTab.value = PersonalTab.ALL
      currentTopicId.value = ''
      void fetchUserInfo()
      void reload()
    },
    { immediate: true }
  )

  watch(
    () => options.isSelf.value,
    isSelf => {
      if (isSelf) return
      if (currentTab.value === PersonalTab.DRAFT || currentTab.value === PersonalTab.FEEDBACK) {
        currentTab.value = PersonalTab.ALL
        currentTopicId.value = ''
        void reload()
      }
    }
  )

  return {
    currentTab,
    tabOptions,
    userInfo,
    postList,
    loading,
    noMore,
    isFeedbackTab,
    topicFilterOptions,
    currentTopicId,
    reload,
    loadMore,
    handleTabChange,
    handleFeedbackTopicChange,
    handleFollowToggle,
    followLoading,
    unfollowLoading,
    handleFollowersClick,
    handleFollowingClick,
    fetchUserInfo
  }
}
