export interface TopicMentionFeedItem {
  /** 话题名（原始大小写） */
  topicName: string
  /** 话题唯一键（小写） */
  topicKey: string
  /** 热度分 */
  heatScore: number
  /** 是否置顶 */
  isPinned?: boolean
}
export interface TopicInfo {
  /** 话题名（原始大小写） */
  topicName: string
  /** 近7天热度分 */
  heatScore: number
  /** 近7天讨论量（帖子数+评论数） */
  discussionCount: number
  /** 是否置顶 */
  isPinned?: boolean
  /** 排名 */
  hotRank?: number
}
export interface GetTopicRelatedPostParams {
  topicKey: string
  sort: 'latest' | 'hot'
  page: number
  size: number
}
