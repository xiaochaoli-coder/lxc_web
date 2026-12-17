import type { PaginationHookConfig } from 'alova/client'
import {
  api_getFundsMovementMessageHistoryPage,
  api_getFundsMovementMessagePage,
  api_pageHistoryMessage,
  api_pageUserMessage
} from '@valulu/api/chance'
import { usePagination } from 'alova/client'
import dayjs from 'dayjs'

export function useExpandPagination(type: 'alert' | 'risk', isHistory: boolean, props: any, config: PaginationHookConfig<any, any> = {}) {
  enum Type {
    IS_ALERT = 1 << 0,
    IS_HISTORY = 1 << 1
  }

  const map = new Map<number, {
    api: (...args: Array<any>) => any
    queryParams: Record<string, any>
  }>()

  map.set(Type.IS_ALERT | Type.IS_HISTORY, {
    api: api_getFundsMovementMessageHistoryPage,
    queryParams: {
      id: props.data.id
    }
  })

  map.set(Type.IS_HISTORY, {
    api: api_pageHistoryMessage,
    queryParams: {
      id: props.data.id
    }
  })

  map.set(Type.IS_ALERT, {
    api: api_getFundsMovementMessagePage,
    queryParams: {
      keyword: props.data.keyword,
      tradeType: props.data.tradeType,
      beginTime: props.beginTime || dayjs().subtract(1, 'month').valueOf(),
      endTime: props.endTime || dayjs().valueOf()
    }
  })

  map.set(0, {
    api: api_pageUserMessage,
    queryParams: {
      keyword: props.data.keyword,
      startTime: props.beginTime || dayjs().subtract(1, 'month').valueOf(),
      endTime: props.endTime || dayjs().valueOf()
    }
  })

  let mapType = 0
  if (type === 'alert') {
    mapType |= Type.IS_ALERT
  }
  if (isHistory) {
    mapType |= Type.IS_HISTORY
  }

  const { api, queryParams } = map.get(mapType)!

  const {
    loading,
    data,
    page,
    pageSize,
    pageCount,
    total,
    send,
    reload
  } = usePagination((page, pageSize) => api({
    page,
    pageSize,
    order: {
      column: 'updateTime',
      asc: false
    },
    ...queryParams
  }), {
    initialData: {
      total: 0,
      data: []
    },
    data: (response: any) => response.list,
    ...config
  })

  return {
    api,
    loading,
    data,
    page,
    pageSize,
    pageCount,
    total,
    send,
    reload
  }
}
