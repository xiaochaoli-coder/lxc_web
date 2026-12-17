export enum NoticeType {
  ALL = 0,
  LIKE = 100,
  REPOSTED = 200,
  COMMIT = 300,
  REPLY = 301,
  FEATURED_PICK = 400,
  FOLLOW = 500,
  FEEDBACK = 600,
  FEEDBACK_CRASH = 1,
  FEEDBACK_REWARD = 2
}

export enum ReadStatus {
  UNREAD = 100,
  READ = 200
}

export enum FeedbackReadStatus {
  UNREAD = 1,
  READ = 2
}

export type NoticeTabKey = 'reposted' | 'comment' | 'featured' | 'follow' | 'feedback'

export const NOTICE_TAB_NOTICE_TYPE: Record<NoticeTabKey, NoticeType> = {
  reposted: NoticeType.REPOSTED,
  comment: NoticeType.COMMIT,
  featured: NoticeType.FEATURED_PICK,
  follow: NoticeType.FOLLOW,
  feedback: NoticeType.FEEDBACK
}
