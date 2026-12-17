const refreshPagingList: ZPagingRef[] = []
const refreshScrollHandlers = new Set<(detail?: RefreshScrollDetail) => void>()

export interface RefreshScrollDetail {
  scrollTop: number
}

export function useRefreshPaging() {
  const pagingRef = ref<ZPagingRef>()

  watch(pagingRef, newVal => {
    if (newVal) {
      refreshPagingList.push(newVal)
    }
  })

  onUnmounted(() => {
    refreshPagingList.pop()
  })

  return pagingRef
}

export function getRefreshPaging() {
  return refreshPagingList[refreshPagingList.length - 1]
}

export function onRefreshPagingScroll(handler: (detail?: RefreshScrollDetail) => void) {
  refreshScrollHandlers.add(handler)
  onUnmounted(() => {
    refreshScrollHandlers.delete(handler)
  })
}

export function triggerRefreshPagingScroll(detail?: RefreshScrollDetail) {
  refreshScrollHandlers.forEach(handler => handler(detail))
}
