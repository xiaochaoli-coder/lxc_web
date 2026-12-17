export interface VirtualListProps<T = any> {
  /**
   * 数据源
   */
  data: T[]
  /**
   * 数据源唯一标识
   */
  dataKey: string

  /**
   * 列表项固定高度
   */
  itemHeight: number

  /**
   * 容器高度
   * @default '100%'
   */
  height?: string | number

  /**
   * 加载状态
   * @default false
   */
  loading?: boolean

  /**
   * 是否已加载完所有数据
   * @default false
   */
  finished?: boolean

  /**
   * 触发加载的阈值（距离底部的像素值）
   * @default 100
   */
  threshold?: number

  /**
   * 是否显示空状态
   * @default true
   */
  showEmpty?: boolean

  /**
   * 空状态文案
   */
  emptyText?: string

  /**
   * 预渲染缓冲区大小（上下各多渲染几项）
   * @default 2
   */
  bufferSize?: number

  /**
   * 是否为全量数据模式
   * 设置为 true 时，不会触发 reachBottom 事件，滚动到底部显示完成提示
   * @default false
   */
  fullDataMode?: boolean
}

/**
 * 滚动信息
 */
export interface ScrollInfo {
  scrollTop: number
  scrollHeight: number
  clientHeight: number
}

/**
 * 虚拟列表组件 Emits
 */
export interface VirtualListEmits {
  /**
   * 滚动事件
   */
  scroll: [info: ScrollInfo]

  /**
   * 到达底部事件
   */
  reachBottom: []
}

/**
 * 可视区域数据
 */
export interface VisibleData<T = any> {
  /**
   * 可视区域的数据项
   */
  items: T[]

  /**
   * 起始索引
   */
  startIndex: number

  /**
   * 结束索引
   */
  endIndex: number

  /**
   * 总高度
   */
  totalHeight: number

  /**
   * Y轴偏移量
   */
  offsetY: number
}

/**
 * 虚拟列表暴露的方法
 */
export interface VirtualListExpose {
  /**
   * 滚动到指定位置
   */
  scrollTo: (top: number, behavior?: ScrollBehavior) => void

  /**
   * 滚动到顶部
   */
  scrollToTop: (behavior?: ScrollBehavior) => void

  /**
   * 获取当前滚动信息
   */
  getScrollInfo: () => ScrollInfo
}
