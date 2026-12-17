import type { RouteLocationNormalized, RouteLocationRaw, Router } from 'vue-router'
import { StorageKeyType, UserRole } from '@valulu/enums'
import { DialogPlugin } from 'tdesign-vue-next'
import { useUserStore } from '@/stores/user'
import { $t, checkLogin } from '@/utils'
import { snapshotPageBeforeNavigation, trackPageNavigation } from '@/utils/analytics/pageTrack'
import { setPageContext } from '@/utils/antiCrawler/pageContext'
import { isAppEmbeddedRoutePath } from '@/utils/appEmbeddedRoutes'
import { VLocalStorage } from '@/utils/storage'

interface CleanRouteLocation {
  path: string
  query: RouteLocationNormalized['query']
  hash: string
}

function needVipUpgrade(to: RouteLocationNormalized, userRole: UserRole): boolean {
  // VIP 用户无需升级
  if (userRole === UserRole.VIP) return false

  // 普通用户访问 VIP 专属页面需要升级
  return to.meta.vip === true
}

function showVipDialog(router: Router): void {
  const dialog = DialogPlugin.confirm({
    header: $t('login.vipRequired'),
    body: $t('login.vipRequiredMessage'),
    confirmBtn: $t('login.upgradeToVip'),
    cancelBtn: $t('common.cancel'),
    onConfirm: () => {
      router.push('/vip')
      dialog.destroy()
    },
    onCancel: () => {
      router.push('/')
      dialog.destroy()
    }
  })
}

async function ensureSessionFromPersistedToken(
  to: RouteLocationNormalized,
  userStore: ReturnType<typeof useUserStore>
) {
  const hasToken = !!VLocalStorage.get(StorageKeyType.ACCOUNT_TOKEN)
  if (!isAppEmbeddedRoutePath(to.path) && hasToken && !userStore.userInfo) {
    try {
      await userStore.getUserInfo()
    } catch (error) {
      console.error('Failed to get user info:', error)
    }
  }
}

function buildRouteWithoutUtmSource(to: RouteLocationNormalized): CleanRouteLocation {
  const query = { ...to.query }
  delete query.utm_source
  return {
    path: to.path,
    query,
    hash: to.hash
  }
}

function handleUtmSource(
  to: RouteLocationNormalized,
  userStore: ReturnType<typeof useUserStore>,
  router: Router
): RouteLocationRaw | null {
  const raw = to.query.utm_source
  if (!raw || typeof raw !== 'string')
    return null

  userStore.setUtmSource(raw)

  const cleanRoute = buildRouteWithoutUtmSource(to)
  const needsReLogin = userStore.userRole === UserRole.ANONYMOUS

  if (!needsReLogin)
    return { ...cleanRoute, replace: true }

  if (to.path === '/login')
    return { ...cleanRoute, replace: true }

  const resolved = router.resolve(cleanRoute)
  const loginQuery = to.path === '/' && !Object.keys(cleanRoute.query ?? {}).length
    ? {}
    : { redirect: resolved.fullPath }

  return {
    path: '/login',
    query: loginQuery,
    replace: true
  }
}

function handleValueClawChatEntry(
  to: RouteLocationNormalized,
  from: RouteLocationNormalized,
  router: Router,
  userStore: ReturnType<typeof useUserStore>
): RouteLocationRaw | boolean | null {
  if (to.path !== '/agentHub/valueClaw')
    return null

  if (!userStore.isLogin) {
    checkLogin()

    if (from.matched.length)
      return false

    return '/agentHub/agentHub'
  }

  const chatUrl = router.resolve('/valueClaw').href
  window.open(chatUrl, '_blank', 'noopener,noreferrer')

  if (from.matched.length)
    return false

  return '/agentHub/agentHub'
}

export function setupRouteGuard(router: Router) {
  router.beforeEach(async (to, from) => {
    snapshotPageBeforeNavigation()

    const userStore = useUserStore()

    await ensureSessionFromPersistedToken(to, userStore)

    const valueClawRedirect = handleValueClawChatEntry(to, from, router, userStore)
    if (valueClawRedirect !== null)
      return valueClawRedirect

    const utmRedirect = handleUtmSource(to, userStore, router)
    if (utmRedirect)
      return utmRedirect

    // if (userStore.userInfo && !userStore.userInfo.parentInviteCode) {
    //   userStore.clearLoginInfo()
    // }

    if (userStore.userRole !== UserRole.ANONYMOUS && to.path === '/login') {
      return '/'
    }

    return true
  })

  router.afterEach((to, from, failure) => {
    trackPageNavigation(from, failure)
    setPageContext(to.path, String(to.name ?? ''))

    const userStore = useUserStore()

    if (needVipUpgrade(to, userStore.userRole)) {
      showVipDialog(router)
    }
  })
}
