import type { GetTopicRelatedPostParams, TopicInfo, TopicMentionFeedItem } from './types'
import { alova } from '../../provider'

export type { GetTopicRelatedPostParams, TopicInfo, TopicMentionFeedItem } from './types'

export function api_createAndPublishPost(params: any) {
  return alova.Post<any>('/community-post/create-and-publish', params)
}

export function api_getPagePost(params: any) {
  return alova.Post<any>('/community-post/page', params)
}

export function api_getPinedPost(params?: any) {
  return alova.Post<any>('/community-post/pinned', params)
}

export function api_toggleLikePost(params: any) {
  return alova.Post<any>('/community-post/interaction/toggle-like', params)
}

export function api_queryUpdateCount(params: any) {
  return alova.Post<any>('/community-post/query-update-count', params)
}

export function api_savePostDraft(params: any) {
  return alova.Post<any>('/community-post/save-draft', params)
}

export function api_getPostPageMe(params: any) {
  return alova.Post<any>('/community-post/page-me', params)
}

export function api_getProfilePinnedPost(params?: any) {
  return alova.Post<any>('/community-post/profile-pinned', params)
}

export function api_postDel(code: any) {
  return alova.Delete<any>(`/community-post/delete?postCode=${code}`)
}

export function api_postDraftPublish(code: any) {
  return alova.Put<any>(`/community-post/publish-draft?postCode=${code}`)
}

export function api_pageInteractionNotice(data: any) {
  return alova.Post('/community-post/page-interaction-notice', data)
}

export function api_page(data: any) {
  return alova.Post('/community-post/notice/un-read/page', data)
}

export function api_getPostDetail(code: any) {
  return alova.Get<any>(`/community-post/get?postCode=${code}`)
}

export function api_markAsRead(data: any) {
  return alova.Put('/community-post/notice/mark-as-read', data)
}

export function api_getUserInfo(userId: string) {
  return alova.Get(`community-post/interaction/getUserInfo?userId=${userId}`)
}

export function api_addComment(data: any) {
  return alova.Post('/community-post/comment/add', data)
}

export function api_pageComment(data: any) {
  return alova.Post<any>('/community-post/comment/page', data)
}

export function api_likeComment(data: any) {
  return alova.Post<any>('/community-post/comment/like', data)
}

export function api_unlikeComment(data: any) {
  return alova.Post<any>('/community-post/comment/unlike', data)
}
export function api_deleteComment(data: any) {
  return alova.Post<any>('/community-post/comment/delete', data)
}
export function api_reportComment(data: any) {
  return alova.Post<any>('/community-post/comment/report', data)
}
export function api_switchCommentEnabled(data: any) {
  return alova.Post<any>('/community-post/comment-enabled', data)
}
export function api_switchPin(data: any) {
  return alova.Post<any>('/community-post/profile-pin', data)
}
export function api_featuredPick(data: any) {
  return alova.Post<any>('/community-post/featured', data)
}
export function api_updateNoticeCount() {
  return alova.Get<any>('/community-post/notice/un-read/count')
}

export function api_markAllAsReadByType(data: any) {
  return alova.Put('/community-post/notice/mark-all-as-read-by-type', data)
}

export function api_exists(params: object) {
  return alova.Get<boolean>('/community-post/comment/exists', { params })
}

/** 关注相关接口 */
export function api_recommendFollow(data: any) {
  return alova.Post<any>('/community-follow/recommend', data)
}
export function api_follow(data: any) {
  return alova.Post<any>('/community-follow/follow', data)
}
export function api_unfollow(data: any) {
  return alova.Post<any>('/community-follow/unfollow', data)
}
export function api_pageFollow(data: any) {
  return alova.Post<any>('/community-follow/feed', data)
}
export function api_pageFans(data: any) {
  return alova.Post<any>('/community-follow/fans/page', data)
}
export function api_pageFollowers(data: any) {
  return alova.Post<any>('/community-follow/following/page', data)
}
export function api_getCoinInfo(id: any) {
  return alova.Get<any>(`/community-post/interaction/getVsTokenHoverVo?vsTokenId=${id}`)
}
export function api_pageCreatorRank({ type, limit }: { type: 'week' | 'month' | 'quarter', limit: number }) {
  return alova.Get<any>(`/community/leaderboard?type=${type}&limit=${limit}`)
}
export function api_getActivityConfig() {
  return alova.Get('/community/leaderboard/config')
}
export function api_getAdvertisement() {
  return alova.Get('/community/banner/list')
}
// 获取话题待选项
export function api_getTopicMentionFeedItems({ keyword }: { keyword: string }) {
  return alova.Get<TopicMentionFeedItem[]>(`/community/topic/autocomplete?keyword=${encodeURIComponent(keyword)}`)
}
// 获取话题排行榜
export function api_getTopicRanking({ limit }: { limit: number }) {
  return alova.Get<TopicMentionFeedItem[]>(`/community/topic/hot?limit=${limit}`)
}
// 查询指定话题信息
export function api_getTopicInfo({ topicKey }: { topicKey: string }) {
  return alova.Get<TopicInfo>(`/community/topic/info?topicKey=${topicKey}`)
}
// 获取话题相关帖子
export function api_getTopicRelatedPosts(params: GetTopicRelatedPostParams) {
  return alova.Get<any>('/community/topic/posts', { params })
}
// 获取反馈列表
export function api_getFeedbackList(params: any) {
  return alova.Get<any>('/feedback/posts', { params })
}
// 获取个人反馈列表
export function api_getPersonalFeedbackList(params: any) {
  return alova.Get<any>('/feedback/my-posts', { params })
}
// 获取反馈详情
export function api_getFeedbackDetail(id: string) {
  return alova.Get<any>(`/feedback/posts/${id}`)
}
// 获取反馈话题列表
export function api_getFeedbackTopicList() {
  return alova.Get<any>('/feedback/topics')
}
// 发布反馈
export function api_publishFeedback(data: any) {
  return alova.Post<any>('/feedback/posts', data)
}
// 删除反馈
export function api_deleteFeedback(postCode: string) {
  return alova.Delete<any>(`/feedback/posts/${postCode}`)
}
// 反馈通知列表
export function api_getFeedbackNoticeList(params: any) {
  return alova.Post<any>('/feedback/notice/page', params)
}
// 标记反馈通知为已读
export function api_markFeedbackNoticeAsRead(data: any) {
  return alova.Put('/feedback/notice/mark-as-read', data)
}
// 标记所有反馈通知为已读
export function api_markAllFeedbackNoticeAsRead() {
  return alova.Put('/feedback/notice/mark-all-as-read')
}
// 获取社区排行榜奖励配置
export function api_getCommunityRankingRewardConfig() {
  return alova.Get<any>('/community/leaderboard/reward-config')
}
// 获取社区反馈奖励配置
export function api_getCommunityFeedbackRewardConfig() {
  return alova.Get<any>('/feedback/reward-config')
}
