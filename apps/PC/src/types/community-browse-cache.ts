import type { CacheSnapshot } from 'vue-virtual-scroller'

/** 列表滚动与虚拟列表行高缓存（多行列表时 scrollerCache 有值） */
export interface CommunityBrowseListScrollPayload {
  scrollTop: number
  scrollerCache?: CacheSnapshot | null
}

/** 社区首页列表浏览缓存 */
export interface CommunityHomeBrowseCache {
  /** 与路由 `/community/home/:tab` 一致，用于恢复时校验 */
  pathTab: string
  postList: any[]
  cursor: string
  timeCursor: string
  noMore: boolean
  sortMode: 'latest' | 'hot'
  page: number
  scroll: CommunityBrowseListScrollPayload
}

/** 社区个人页列表浏览缓存 */
export interface CommunityPersonalBrowseCache {
  /** `CommunityPersonal` 为 `self`，否则为 `route.params.id` */
  routeUserKey: string
  currentTab: number
  postList: any[]
  cursor: string
  timeCursor: string
  noMore: boolean
  userInfo: any | null
  scroll: CommunityBrowseListScrollPayload
  /** 「我的反馈」Tab 下的话题筛选 id */
  feedbackTopicId?: string | number
  /** 「我的反馈」Tab 下的页码（page 分页） */
  feedbackPage?: number
}

/** 反馈列表页浏览缓存（`/community/feedback`） */
export interface CommunityFeedbackBrowseCache {
  /** 当前选中的反馈话题 id */
  topicId: string | number
  postList: any[]
  page: number
  noMore: boolean
  scroll: CommunityBrowseListScrollPayload
}

/** 话题页帖子列表浏览缓存（`/community/topic/:topicKey`） */
export interface CommunityTopicBrowseCache {
  /** 与路由 `topicKey` 一致，用于恢复时校验 */
  topicKey: string
  postList: any[]
  page: number
  noMore: boolean
  sortMode: 'latest' | 'hot'
  topicInfo: any | null
  scroll: CommunityBrowseListScrollPayload
}
