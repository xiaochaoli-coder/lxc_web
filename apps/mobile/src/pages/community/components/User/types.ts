export interface CommunityUserInfo {
  userId: string
  username: string
  introduction?: string
  icon?: string
  avatar?: string
  followed?: boolean
  fansCount?: number
  followCount?: number
  rank?: string | number
  score?: number | string
}
