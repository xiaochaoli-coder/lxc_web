import type { CommunityFeedbackBrowseCache, CommunityHomeBrowseCache, CommunityPersonalBrowseCache, CommunityTopicBrowseCache } from '@/types/community-browse-cache'
import { api_getActivityConfig, api_getUserInfo, api_updateNoticeCount } from '@valulu/api/community'
import { defineStore } from 'pinia'
import { useUserStore } from '@/stores/user'

export interface CoinInfoCard {
  show: boolean
  position?: {
    left: number
    top: number
  }
  /** 代币 id，来自 `data-coin-id` */
  vsTokenId?: string
}

export interface FollowUserCard {
  show: boolean
  position?: {
    left: number
    top: number
  }
  style?: {
    width?: number
    height?: number
    space?: number
  }
  userInfo?: {
    icon: string
    username: string
    introduction: string
    userId: string
    followCount: number
    fansCount: number
    followFlag: boolean
  }
}

export const useCommunityStore = defineStore('community', () => {
  const userStore = useUserStore()
  // 显示回复输入框的评论id
  const showReplyInputId = ref<string>('')
  // 显示回复输入框的帖子code
  const showReplyInputPostCode = ref<string>('')
  // 未读通知数量
  const noticeCount = ref<Record<string, number>>({})
  // 社区用户信息
  const userInfo = ref<any>(null)
  // 用户关注卡片
  const followUserCard = ref<FollowUserCard>({
    show: false,
    position: {
      left: 0,
      top: 0
    }
  })
  // 代币信息卡片
  const coinInfoCard = ref<CoinInfoCard>({
    show: false,
    position: {
      left: 0,
      top: 0
    }
  })
  const activityConfig = ref<any>({
    weekEnabled: false,
    monthEnabled: false,
    quarterEnabled: false
  })
  const userFollowInfoMap = ref<Map<string, FollowUserCard['userInfo']>>(new Map())

  /** 从首页进入帖子/用户详情前写入；返回首页且 intent 为 true 时用于恢复 */
  const homeBrowseCache = ref<CommunityHomeBrowseCache | null>(null)
  const homeBrowseRestoreIntent = ref(false)

  /** 从个人页进入帖子/他人主页前写入；返回且 intent 为 true 时用于恢复 */
  const personalBrowseCache = ref<CommunityPersonalBrowseCache | null>(null)
  const personalBrowseRestoreIntent = ref(false)

  /** 从话题页进入帖子详情前写入；返回话题页且 intent 为 true 时用于恢复 */
  const topicBrowseCache = ref<CommunityTopicBrowseCache | null>(null)
  const topicBrowseRestoreIntent = ref(false)

  /** 从反馈列表进入反馈详情前写入；返回反馈列表且 intent 为 true 时用于恢复 */
  const feedbackBrowseCache = ref<CommunityFeedbackBrowseCache | null>(null)
  const feedbackBrowseRestoreIntent = ref(false)

  function setHomeBrowseCache(payload: CommunityHomeBrowseCache | null) {
    homeBrowseCache.value = payload
  }
  function setHomeBrowseRestoreIntent(value: boolean) {
    homeBrowseRestoreIntent.value = value
  }
  function clearHomeBrowseCache() {
    homeBrowseCache.value = null
    homeBrowseRestoreIntent.value = false
  }

  function setPersonalBrowseCache(payload: CommunityPersonalBrowseCache | null) {
    personalBrowseCache.value = payload
  }
  function setPersonalBrowseRestoreIntent(value: boolean) {
    personalBrowseRestoreIntent.value = value
  }
  function clearPersonalBrowseCache() {
    personalBrowseCache.value = null
    personalBrowseRestoreIntent.value = false
  }

  function setTopicBrowseCache(payload: CommunityTopicBrowseCache | null) {
    topicBrowseCache.value = payload
  }
  function setTopicBrowseRestoreIntent(value: boolean) {
    topicBrowseRestoreIntent.value = value
  }
  function clearTopicBrowseCache() {
    topicBrowseCache.value = null
    topicBrowseRestoreIntent.value = false
  }

  function setFeedbackBrowseCache(payload: CommunityFeedbackBrowseCache | null) {
    feedbackBrowseCache.value = payload
  }
  function setFeedbackBrowseRestoreIntent(value: boolean) {
    feedbackBrowseRestoreIntent.value = value
  }
  function clearFeedbackBrowseCache() {
    feedbackBrowseCache.value = null
    feedbackBrowseRestoreIntent.value = false
  }

  // 显示评论回复输入框
  function handleShowReplyInput(id: string) {
    showReplyInputId.value = id
  }
  function handleShowReplyInputPostCode(postCode: string) {
    showReplyInputPostCode.value = postCode
  }
  async function updateNoticeCount() {
    if (!userStore.isLogin) {
      noticeCount.value = {}
      return
    }
    try {
      const res = await api_updateNoticeCount()
      const result: Record<string, number> = {}
      Object.keys(res).map(key => {
        result[key] = Number(res[key])
      })
      noticeCount.value = result
    } catch (error) {
      console.error(error)
    }
  }
  async function getUserInfo() {
    if (!userStore.isLogin) return
    const res = await api_getUserInfo(userStore.userInfo?.id as string)
    userInfo.value = res
  }
  async function getActivityConfig() {
    const res = await api_getActivityConfig()
    activityConfig.value = res
  }
  function setFollowUserCard(show: boolean, userInfo?: FollowUserCard['userInfo'], position?: FollowUserCard['position'], style?: FollowUserCard['style']) {
    followUserCard.value.show = show
    if (!show) return
    // 如果缓存中没有该用户，则添加到缓存
    if (!userFollowInfoMap.value.has(userInfo?.userId as string)) {
      userFollowInfoMap.value.set(userInfo?.userId as string, userInfo)
      followUserCard.value.userInfo = userInfo
    } else {
      followUserCard.value.userInfo = userFollowInfoMap.value.get(userInfo?.userId as string)
    }
    followUserCard.value.position = position
    followUserCard.value.style = style
  }
  function setCoinInfoCard(show: boolean, vsTokenId?: string, position?: CoinInfoCard['position']) {
    coinInfoCard.value.show = show
    if (!show) return
    coinInfoCard.value.vsTokenId = vsTokenId
    coinInfoCard.value.position = position
  }
  return {
    showReplyInputId,
    showReplyInputPostCode,
    noticeCount,
    userInfo,
    followUserCard,
    coinInfoCard,
    userFollowInfoMap,
    homeBrowseCache,
    homeBrowseRestoreIntent,
    personalBrowseCache,
    personalBrowseRestoreIntent,
    topicBrowseCache,
    topicBrowseRestoreIntent,
    feedbackBrowseCache,
    feedbackBrowseRestoreIntent,
    setHomeBrowseCache,
    setHomeBrowseRestoreIntent,
    clearHomeBrowseCache,
    setPersonalBrowseCache,
    setPersonalBrowseRestoreIntent,
    clearPersonalBrowseCache,
    setTopicBrowseCache,
    setTopicBrowseRestoreIntent,
    clearTopicBrowseCache,
    setFeedbackBrowseCache,
    setFeedbackBrowseRestoreIntent,
    clearFeedbackBrowseCache,
    activityConfig,
    handleShowReplyInput,
    handleShowReplyInputPostCode,
    updateNoticeCount,
    getUserInfo,
    getActivityConfig,
    setFollowUserCard,
    setCoinInfoCard
  }
})
