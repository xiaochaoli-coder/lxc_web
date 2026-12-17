import { useUserStore } from '@/stores/user'

/**
 * 跳转嵌入 H5 页面前校验本地登录会话是否仍有效。
 * 已被挤下线时请求层会弹出 App 端下线提示，本方法返回 false 以阻止跳转，避免 H5 侧再提示。
 * 本地未登录时直接放行（游客可浏览等场景）。
 */
export function useEnsureLoginSession() {
  const userStore = useUserStore()

  async function ensureLoginSession(): Promise<boolean> {
    if (!userStore.isLogin) return true
    return userStore.getUserInfo()
  }

  return { ensureLoginSession }
}
