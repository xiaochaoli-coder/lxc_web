import type { App } from 'vue'
// https://moonofweisheng.github.io/uni-mini-router/guide/api.html#router%E5%AE%9E%E4%BE%8B%E6%96%B9%E6%B3%95
import { createRouter } from 'uni-mini-router'
import pagesJsonToRoutes from 'uni-parse-pages'
import { useWotDialog } from '@/hooks/useWotMessage'
import pagesJson from '@/pages.json'
import { useUserStore } from '@/stores/user'
import { $t } from '@/utils'
import { getAuthState, handleInviteCode, isValidUser, PROTECTED_ROUTES, shouldForceLogin } from './routeGuard'

const routes = pagesJsonToRoutes(pagesJson)

const router = createRouter({
  routes: [...routes]
})

router.beforeEach(async (to, from, next) => {
  // console.log('beforeEach:', to, from)

  try {
    if (to.path === PROTECTED_ROUTES.REGISTER) {
      handleInviteCode(to)
    }

    const authState = getAuthState()

    // 已登录的有效用户访问登录页，重定向到首页
    if (isValidUser(authState) && to.path === PROTECTED_ROUTES.LOGIN) {
      next(PROTECTED_ROUTES.HOME)
    }

    // 检查是否需要强制登录
    if (shouldForceLogin(to, authState)) {
      const userStore = useUserStore()
      userStore.clearLoginInfo()

      const message = useWotDialog()
      message
        .confirm({ msg: $t('login.pleaseLogin'), confirmButtonText: $t('login.goToLogin') })
        .then(() => {
          next(PROTECTED_ROUTES.LOGIN)
        })
        .catch(() => {
          next(false)
        })
    }

    // 其他情况放行
    next()
  } catch (error) {
    console.error('路由守卫执行错误:', error)
    next() // 暂时放行
  }
})

export default function (app: App) {
  app.use(router)
}

export { router }
