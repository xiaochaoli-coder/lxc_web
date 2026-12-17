import type { UserInfo } from '@valulu/api/account'
import type { Route } from 'uni-mini-router'
import { useUserStore } from '@/stores/user'

export interface AuthState {
  isLoggedIn: boolean
  userInfo: UserInfo | undefined
}

export const PROTECTED_ROUTES = {
  USER_PREFIX: ['user'],
  LOGIN: '/pages/login/login',
  REGISTER: '/pages/login/register',
  HOME: '/pages/home/index'
} as const

// 获取当前认证状态
export function getAuthState(): AuthState {
  const userStore = useUserStore()
  const userInfo = userStore.userInfo
  const isLoggedIn = !!userInfo?.id

  return {
    isLoggedIn,
    userInfo
  }
}

// 处理邀请码设置
export function handleInviteCode(to: Route): void {
  const inviteCode = to.query?.inviteCode
  if (inviteCode && typeof inviteCode === 'string') {
    useUserStore().setInviteCode(inviteCode)
  }
}

// 检查是否为有效的登录用户
export function isValidUser(authState: AuthState): boolean {
  const { isLoggedIn } = authState
  return isLoggedIn
}

// 检查页面是否需要登录才能访问
export function shouldForceLogin(to: Route, authState: AuthState): boolean {
  const { isLoggedIn } = authState
  const accessingPages = !isLoggedIn && PROTECTED_ROUTES.USER_PREFIX.some(prefix => to.path?.includes(prefix))

  return accessingPages
}
