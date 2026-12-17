import { router } from '@/plugins/router'
import { openUrl } from '@/utils'

export type ValueClawNavigateRouteName = 'Login' | 'ValueClawCredit' | 'VIP' | 'User'

let routeNavigate: ((name: ValueClawNavigateRouteName) => void) | null = null

export function setValueClawRouteNavigate(handler: typeof routeNavigate) {
  routeNavigate = handler
}

export function navigateValueClawRoute(name: ValueClawNavigateRouteName) {
  routeNavigate?.(name)
}

export function createValueClawRouteNavigate(options: {
  presentation: 'dialog' | 'page'
  closeDialog?: () => void
}) {
  return (name: ValueClawNavigateRouteName) => {
    if (options.presentation === 'dialog')
      options.closeDialog?.()

    const { href } = router.resolve({ name })

    if (options.presentation === 'page') {
      openUrl(href)
      return
    }

    router.push({ name }).then()
  }
}
