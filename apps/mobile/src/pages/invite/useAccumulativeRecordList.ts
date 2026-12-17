import { usePagination } from 'alova/client'

interface UseAccumulativeRecordListOptions<T> {
  initialPageSize?: number
  data?: (response: { list?: T[] }) => T[]
}

export function useAccumulativeRecordList<T extends Record<string, any>>(
  fetcher: (page: number, pageSize: number) => any,
  options: UseAccumulativeRecordListOptions<T> = {}
) {
  const list = ref<T[]>([])

  const { loading, data, page, pageSize, total, reload } = usePagination(
    fetcher,
    {
      initialData: {
        total: 0,
        data: []
      },
      initialPageSize: options.initialPageSize ?? 10,
      data: options.data ?? ((response: { list?: T[] }) => response.list ?? [])
    }
  )

  watch([data, page], ([rows, currentPage]) => {
    const nextRows = (rows ?? []) as T[]
    if (currentPage === 1) {
      list.value = nextRows
      return
    }
    list.value = [...list.value, ...nextRows]
  })

  const hasMore = computed(() => list.value.length < total.value)
  const finished = computed(() => !hasMore.value && list.value.length > 0)

  function loadMore() {
    if (loading.value || !hasMore.value) return
    page.value += 1
  }

  function resetList() {
    list.value = []
  }

  return {
    list,
    loading,
    page,
    pageSize,
    total,
    reload,
    hasMore,
    finished,
    loadMore,
    resetList
  }
}
