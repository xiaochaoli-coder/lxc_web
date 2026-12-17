import type { FunctionalComponent, VNode } from 'vue'

export interface Column {
  type?: 'data' | 'index' | 'expand'
  title?: string
  dataIndex?: string | symbol
  align?: 'left' | 'center' | 'right'
  slot?: string
  render?: (rowData: any, column: Column, value: any, index: number) => string | number | FunctionalComponent | Element | VNode
  sort?: boolean
  minWidth?: number | string
  width?: number | string
  fixed?: 'left' | 'right'
  tip?: string
}

export type Sort = 'default' | 'asc' | 'desc'

export interface BaseSortEvent {
  dataIndex: string | symbol
  sort: Sort
}

export interface ExpandEvent {
  key: any
  expand: boolean
}

export interface SortEvent {
  asc: boolean
  column: string | symbol
}
export interface PaginationProps {
  showPageSize?: boolean
}
