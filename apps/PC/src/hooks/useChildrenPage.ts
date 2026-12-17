import { $t } from '@/utils'

interface Option<Value> {
  name: string
  value: Value
  title?: string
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
    name: v.name
  })))

  const route = useRoute()

  let redirectPageValue: Value = pages[0]?.value as Value
  if (defaultPage) {
    const { value } = pages.find(v => v.name === defaultPage) || {}
    redirectPageValue = value as Value
  }

  const currentPage = ref<Value>()

  watch(() => route.name, () => {
    const { value } = options.value.find(v => v.name === route.name) || { value: redirectPageValue }
    currentPage.value = value
  }, { immediate: true })

  const router = useRouter()

  watch(currentPage, value => {
    const { name } = options.value.find(v => v.value === value)!
    router.push({ name }).then()
  })

  return {
    currentPage: currentPage as unknown as Ref<Value>,
    options
  }
}
