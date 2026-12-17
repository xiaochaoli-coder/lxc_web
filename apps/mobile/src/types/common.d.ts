export interface PageQueryParam {
  page: number
  pageSize: number
}

interface PageOrder {
  asc: boolean
  column: string
}

export interface PageOrderParam {
  order?: PageOrder[]
}

export type PageOrderQueryParam = PageQueryParam & PageOrderParam

export interface PageResult<T = any, E = any> {
  list: T[]
  total: number
  extend: E
}

export interface ScrollResult<T = any, E = any> {
  list: T[]
  cursor: E
}
