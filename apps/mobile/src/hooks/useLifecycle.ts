import type { EventBusKey } from '@vueuse/core'
import { useEventBus } from '@vueuse/core'

const injectionKey = Symbol('parent') as InjectionKey<symbol>

const callLifecycleEventBusKey: EventBusKey<{
  hook: 'onShow' | 'onHide'
  symbol: symbol
}> = Symbol('call-lifecycle')

export function usePageLifecycle() {
  const pageKey = Symbol('page-key')
  provide(injectionKey, pageKey)

  const setSortEventBus = useEventBus(callLifecycleEventBusKey)

  onShow(() => {
    setSortEventBus.emit({
      hook: 'onShow',
      symbol: pageKey
    })
  })

  onHide(() => {
    setSortEventBus.emit({
      hook: 'onHide',
      symbol: pageKey
    })
  })
}

export function useComponentLifecycle() {
  const pageKey = inject(injectionKey)

  const setSortEventBus = useEventBus(callLifecycleEventBusKey)

  type Hook = () => any

  const onShows: Array<Hook> = []
  const onHides: Array<Hook> = []

  setSortEventBus.on(event => {
    if (event.symbol !== pageKey) return
    if (event.hook === 'onShow') {
      onShows.map(v => v())
    } else if (event.hook === 'onHide') {
      onHides.map(v => v())
    }
  })

  function onShow(hook: Hook) {
    onShows.push(hook)
    // 模拟第一次会触发 onShow 时机可能有误
    setTimeout(() => {
      hook()
    }, 0)
  }

  function onHide(hook: Hook) {
    onHides.push(hook)
  }

  onUnmounted(() => {
    onShows.length = 0
    onHides.length = 0
  })

  return {
    onShow,
    onHide
  }
}
