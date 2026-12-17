import type { Ref } from 'vue'
import type { RouteLocationNormalized } from 'vue-router'
import type { CacheSnapshot } from 'vue-virtual-scroller'
import type { CommunityBrowseListScrollPayload, CommunityFeedbackBrowseCache, CommunityHomeBrowseCache, CommunityPersonalBrowseCache, CommunityTopicBrowseCache } from '@/types/community-browse-cache'
import { useCommunityStore } from '@/stores/community'

/** 从 PostList 暴露的、与浏览缓存相关的实例能力 */
export interface CommunityPostListBrowseExpose {
  getScrollPosition: () => { scrollTop: number, scrollHeight: number, clientHeight: number }
  getScrollerCacheSnapshot?: () => CacheSnapshot | undefined
  restoreScrollerCache?: (snapshot: CacheSnapshot | null | undefined) => boolean
  scrollToPosition: (arg: number | { scrollTop?: number, postCode?: string, index?: number }, opts?: object) => void
  scrollTop?: (opts?: { smooth?: boolean }) => void
}

const DETAIL_ROUTES_FOR_RESTORE = new Set(['CommunityPostDetail', 'CommunityPersonalDetail', 'CommunityTopic', 'CommunityFeedbackDetail'])

export function useCommunityBrowseCache() {
  const communityStore = useCommunityStore()

  async function captureScroll(postListRef: CommunityPostListBrowseExpose | null | undefined): Promise<CommunityBrowseListScrollPayload> {
    await nextTick()
    await nextTick()
    const pos = postListRef?.getScrollPosition?.() ?? { scrollTop: 0, scrollHeight: 0, clientHeight: 0 }
    const scrollerCache = postListRef?.getScrollerCacheSnapshot?.() ?? null
    return {
      scrollTop: pos.scrollTop,
      scrollerCache
    }
  }

  function restoreScroll(postListRef: CommunityPostListBrowseExpose | null | undefined, scroll: CommunityBrowseListScrollPayload) {
    if (!postListRef) return
    nextTick(() => {
      requestAnimationFrame(() => {
        if (scroll.scrollerCache && postListRef.restoreScrollerCache) {
          postListRef.restoreScrollerCache(scroll.scrollerCache)
        }
        postListRef.scrollToPosition(scroll.scrollTop, { smooth: false })
      })
    })
  }

  function shouldSaveBrowseOnLeave(to: RouteLocationNormalized) {
    return DETAIL_ROUTES_FOR_RESTORE.has(String(to.name))
  }

  function applyHomeCacheToRefs(
    refs: {
      postList: Ref<any[]>
      cursor: Ref<string>
      timeCursor: Ref<string>
      noMore: Ref<boolean>
      sortMode: Ref<'latest' | 'hot'>
      page: Ref<number>
    },
    cache: CommunityHomeBrowseCache
  ) {
    refs.postList.value = [...cache.postList]
    refs.cursor.value = cache.cursor
    refs.timeCursor.value = cache.timeCursor
    refs.noMore.value = cache.noMore
    refs.sortMode.value = cache.sortMode
    refs.page.value = cache.page
  }

  function applyPersonalCacheToRefs(
    refs: {
      postList: Ref<any[]>
      cursor: Ref<string>
      timeCursor: Ref<string>
      noMore: Ref<boolean>
      userInfo: Ref<any | null>
      currentTab: Ref<number>
    },
    cache: CommunityPersonalBrowseCache
  ) {
    refs.postList.value = [...cache.postList]
    refs.cursor.value = cache.cursor
    refs.timeCursor.value = cache.timeCursor
    refs.noMore.value = cache.noMore
    refs.userInfo.value = cache.userInfo
    refs.currentTab.value = cache.currentTab
  }

  function applyFeedbackCacheToRefs(
    refs: {
      postList: Ref<any[]>
      page: Ref<number>
      noMore: Ref<boolean>
      topicId: Ref<string | number>
    },
    cache: CommunityFeedbackBrowseCache
  ) {
    refs.postList.value = [...cache.postList]
    refs.page.value = cache.page
    refs.noMore.value = cache.noMore
    refs.topicId.value = cache.topicId
  }

  function applyTopicCacheToRefs(
    refs: {
      postList: Ref<any[]>
      page: Ref<number>
      noMore: Ref<boolean>
      sortMode: Ref<'latest' | 'hot'>
      topicInfo: Ref<any | null>
    },
    cache: CommunityTopicBrowseCache
  ) {
    refs.postList.value = [...cache.postList]
    refs.page.value = cache.page
    refs.noMore.value = cache.noMore
    refs.sortMode.value = cache.sortMode
    refs.topicInfo.value = cache.topicInfo
  }

  function tryConsumeHomeRestore(route: RouteLocationNormalized): CommunityHomeBrowseCache | null {
    const tab = String(route.params.tab ?? 'index')
    const cache = communityStore.homeBrowseCache
    if (!communityStore.homeBrowseRestoreIntent || !cache) return null
    if (cache.pathTab !== tab) {
      communityStore.clearHomeBrowseCache()
      return null
    }
    communityStore.setHomeBrowseRestoreIntent(false)
    return cache
  }

  function personalRouteUserKey(route: RouteLocationNormalized, isSelf: boolean) {
    return isSelf ? 'self' : String(route.params.id ?? '')
  }

  function tryConsumePersonalRestore(route: RouteLocationNormalized, isSelf: boolean): CommunityPersonalBrowseCache | null {
    const key = personalRouteUserKey(route, isSelf)
    const cache = communityStore.personalBrowseCache
    if (!communityStore.personalBrowseRestoreIntent || !cache) return null
    if (cache.routeUserKey !== key) {
      communityStore.clearPersonalBrowseCache()
      return null
    }
    communityStore.setPersonalBrowseRestoreIntent(false)
    return cache
  }

  function tryConsumeFeedbackRestore(_route: RouteLocationNormalized): CommunityFeedbackBrowseCache | null {
    const cache = communityStore.feedbackBrowseCache
    if (!communityStore.feedbackBrowseRestoreIntent || !cache) return null
    communityStore.setFeedbackBrowseRestoreIntent(false)
    return cache
  }

  function tryConsumeTopicRestore(route: RouteLocationNormalized): CommunityTopicBrowseCache | null {
    const key = String(route.params.topicKey ?? '')
    const cache = communityStore.topicBrowseCache
    if (!communityStore.topicBrowseRestoreIntent || !cache) return null
    if (cache.topicKey !== key) {
      communityStore.clearTopicBrowseCache()
      return null
    }
    communityStore.setTopicBrowseRestoreIntent(false)
    return cache
  }

  return {
    captureScroll,
    restoreScroll,
    shouldSaveBrowseOnLeave,
    applyHomeCacheToRefs,
    applyPersonalCacheToRefs,
    applyFeedbackCacheToRefs,
    tryConsumeHomeRestore,
    tryConsumeFeedbackRestore,
    tryConsumePersonalRestore,
    tryConsumeTopicRestore,
    applyTopicCacheToRefs,
    personalRouteUserKey
  }
}
