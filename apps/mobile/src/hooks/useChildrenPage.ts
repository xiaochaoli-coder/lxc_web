import { useComponentLifecycle } from '@/hooks/useLifecycle'
import { useAnalyticsPageTrackingStore } from '@/stores/analyticsPageTracking'
import { $t } from '@/utils'

interface Option<Value> {
  name: string
  value: Value
  title?: string
  component?: any
}

/**
 * 子页面路由
 *
 * pages.name 必须同 router 中的 name 一致，也必须同多语言 router 中的配置名称一致
 * @param {Array<Option<Value>>} pages
 * @param {Value} defaultPage
 * @returns {{currentPage: Ref<Value>, options: ComputedRef<{label: string, value: Value, name: string}[]>}}
 */
export function useChildrenPage<Value = number>(pages: Array<Option<Value>>, defaultPage?: Value) {
  const options = computed(() => pages.map(v => ({
    label: $t(`route.${v.title || v.name}`),
    value: v.value,
    name: v.name,
    component: v.component
  })))

  let redirectPageValue: Value = pages[0]?.value as Value
  if (defaultPage) {
    const { value } = pages.find(v => v.name === defaultPage) || {}
    redirectPageValue = value as Value
  }

  const currentPage = ref<Value>(redirectPageValue)

  const componentPage = computed(() => {
    const option = options.value.find(v => v.value === currentPage.value)!
    return option.component
  })

  const lazyComponent = reactive(new Set())

  watchEffect(() => {
    lazyComponent.add(currentPage.value)
  })

  return {
    currentPage: currentPage as unknown as Ref<Value>,
    options,
    componentPage,
    lazyComponent
  }
}

interface TrackingChildrenPageOption<Value> {
  defaultPage?: Value
  perPage?: string
  enableLog?: boolean
}

export function useTrackingChildrenPage<Value = number>(pages: Array<Option<Value>>, trackingChildrenPageOption?: TrackingChildrenPageOption<Value>) {
  const {
    currentPage,
    options,
    componentPage,
    lazyComponent
  } = useChildrenPage<Value>(pages, trackingChildrenPageOption?.defaultPage)

  const { onShow, onHide } = useComponentLifecycle()

  function getOption() {
    return options.value.find(v => v.value === currentPage.value)!
  }

  const analyticsPageTrackingStore = useAnalyticsPageTrackingStore()

  const trackChildrenPage = analyticsPageTrackingStore.trackChildrenPage(trackingChildrenPageOption?.perPage)

  let componentShow = false

  onShow(() => {
    componentShow = true
    // 首次进入该页面和回到页面该页面
    const option = getOption()
    trackChildrenPage({
      name: option.name,
      title: option.name
    })
  })

  onUnload(() => {
    componentShow = false
    // 退出该页面
    analyticsPageTrackingStore.routerTracker.trackEnd()
  })

  watchEffect(() => {
    const option = getOption()
    if (!componentShow) return
    // 在该页面中切换
    trackChildrenPage({
      name: option.name,
      title: option.name
    })
  })

  return {
    currentPage,
    options,
    componentPage,
    lazyComponent
  }
}
