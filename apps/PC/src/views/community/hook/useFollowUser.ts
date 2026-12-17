import type { FollowUserCard } from '@/stores/community'
import { useCommunityStore } from '@/stores/community'
import { useUserStore } from '@/stores/user'

/** 从头像移到卡片有一段空隙，延迟关闭以便指针能进入卡片 */
const HIDE_USER_CARD_DELAY_MS = 200

let hideUserCardTimer: ReturnType<typeof setTimeout> | null = null

function clearHideUserCardTimer() {
  if (!hideUserCardTimer) return
  clearTimeout(hideUserCardTimer)
  hideUserCardTimer = null
}

export function useFollowUser() {
  const communityLayoutWrapperRef = inject<Ref<HTMLElement | null>>('communityLayoutWrapperRef')
  const communityStore = useCommunityStore()
  const userStore = useUserStore()
  const router = useRouter()
  const route = useRoute()
  const isPersonal = computed(() => {
    return ['CommunityPersonal', 'CommunityPersonalDetail'].includes(route.name as string)
  })
  function calculateFollowUserPosition(targetEl: HTMLElement) {
    const targetRect = targetEl.getBoundingClientRect()
    const communityLayoutWrapperRect = communityLayoutWrapperRef?.value?.getBoundingClientRect() || { left: 0, top: 0 }
    return {
      left: targetRect.left - communityLayoutWrapperRect.left,
      top: (targetRect.top + targetRect.height) - communityLayoutWrapperRect.top
    }
  }
  function showUserCard(targetEl: HTMLElement, userInfo?: FollowUserCard['userInfo'], style?: FollowUserCard['style']) {
    clearHideUserCardTimer()
    const position = calculateFollowUserPosition(targetEl)
    communityStore.setFollowUserCard(true, userInfo, position, style)
  }
  /** 离开头像/触发区域时用：给指针时间移到卡片上 */
  function scheduleHideUserCard() {
    clearHideUserCardTimer()
    hideUserCardTimer = setTimeout(() => {
      hideUserCardTimer = null
      communityStore.setFollowUserCard(false)
    }, HIDE_USER_CARD_DELAY_MS)
  }
  /** 指针进入卡片：取消即将关闭 */
  function cancelHideUserCard() {
    clearHideUserCardTimer()
  }
  /** 离开卡片或需要立刻关掉 */
  function hideUserCardNow() {
    clearHideUserCardTimer()
    communityStore.setFollowUserCard(false)
  }
  function handleJumpPersonalDetail(targetUserId: string) {
    if (!userStore.isLogin || isPersonal.value) return
    communityStore.setFollowUserCard(false)
    if (targetUserId === userStore.userInfo?.id) {
      router.push({ name: 'CommunityPersonal' })
      return
    }
    router.push({
      name: 'CommunityPersonalDetail',
      params: { id: targetUserId }
    })
  }
  return {
    showUserCard,
    scheduleHideUserCard,
    cancelHideUserCard,
    hideUserCardNow,
    handleJumpPersonalDetail
  }
}
