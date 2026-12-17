/**
 * @file mobile.ts
 * @description Uni 框架下特有的辅助工具库，让其他工具库与 PC 端保持更高的统一性
 */

/** 与 pages.json globalStyle 中 rpx 配置保持一致 */
export const RPX_CALC_MAX_DEVICE_WIDTH = 500
export const RPX_CALC_BASE_DEVICE_WIDTH = 375

/** 当前用于 rpx 换算的有效基准宽度（px） */
export function getRpxBaseWidth() {
  const { windowWidth } = uni.getSystemInfoSync()
  if (windowWidth > RPX_CALC_MAX_DEVICE_WIDTH) {
    return RPX_CALC_BASE_DEVICE_WIDTH
  }
  return windowWidth
}

export function px2rpx(px: number) {
  return (750 / getRpxBaseWidth()) * px
}

export function rpx2px(rpx: number) {
  return (getRpxBaseWidth() / 750) * rpx
}

export function open(url: string, params: object = {}) {
  const searchParams = []
  for (const [key, value] of Object.entries(params)) {
    if (Array.isArray(value)) {
      for (const item of value) {
        searchParams.push(`${encodeURIComponent(key)}=${encodeURIComponent(item)}`)
      }
    } else if ([null, void 0].includes(value)) {
      searchParams.push(`${encodeURIComponent(key)}=`)
    } else {
      searchParams.push(`${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
    }
  }
  if (searchParams.length) {
    url = `${url}?${searchParams.join('&')}`
  }
  // #ifdef H5
  window.open(url, '_blank')
  // #endif
  // #ifdef APP
  plus.runtime.openURL(url)
  // #endif
}

/**
 * 优化节点选职方法
 * 1. uni 中将节点称为 node 而不是 dom 故关键词为 node
 * 2. uni.createSelectorQuery().select(selector) 则为 getNode 开头 ; uni.createSelectorQuery().selectAll(selector) 则为 getNodes 开头
 * 3. 继续跟上后面的操作名如 .boundingClientRect() 则为 BoundingClientRect 结尾
 * 4. 开头 + 结尾组合方法名
 * 5. 统一返回类型，比如 getNode 一定返回 NodeInfo 类型，getNodes 一定返回 NodeInfo[] 类型
 * 6. 上述例子则为 getNode + boundingClientRect = getNodeBoundingClientRect(): NodeInfo
 */
type NodeInfo = UniNamespace.NodeInfo

export function getNodeBoundingClientRect(selector: string): Promise<NodeInfo | null> {
  return new Promise(resolve => {
    uni.createSelectorQuery()
      .select(selector)
      .boundingClientRect(result => {
        if (Array.isArray(result)) {
          resolve(result[0])
        } else {
          resolve(result)
        }
      })
      .exec()
  })
}

export function getNodesBoundingClientRect(selector: string): Promise<NodeInfo[] | null> {
  return new Promise(resolve => {
    uni.createSelectorQuery()
      .selectAll(selector)
      .boundingClientRect(result => {
        if (Array.isArray(result)) {
          resolve(result)
        } else {
          resolve([result])
        }
      })
      .exec()
  })
}

function clampScrollLeft(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

export function calcHorizontalScrollCenter(options: {
  itemWidths: number[]
  activeIndex: number
  gapPx: number
  viewportWidth: number
}) {
  const { itemWidths, activeIndex, gapPx, viewportWidth } = options
  if (!itemWidths.length || activeIndex < 0 || !viewportWidth) return 0

  let tabOffsetLeft = 0
  for (let itemIndex = 0; itemIndex < activeIndex; itemIndex++)
    tabOffsetLeft += (itemWidths[itemIndex] ?? 0) + gapPx

  const tabWidth = itemWidths[activeIndex] ?? 0
  const contentWidth = itemWidths.reduce((sum, width) => sum + width, 0)
    + gapPx * Math.max(itemWidths.length - 1, 0)
  const maxScrollLeft = Math.max(contentWidth - viewportWidth, 0)
  const targetScrollLeft = tabOffsetLeft + tabWidth / 2 - viewportWidth / 2

  return Math.round(clampScrollLeft(targetScrollLeft, 0, maxScrollLeft))
}

export async function scrollHorizontalToCenter(options: {
  scrollViewSelector: string
  itemSelector: string
  activeIndex: number
  gapRpx: number
  setScrollLeft: (value: number) => void
}) {
  await nextTick()

  const viewport = await getNodeBoundingClientRect(options.scrollViewSelector)
  const nodes = await getNodesBoundingClientRect(options.itemSelector)
  if (!viewport?.width || !nodes?.length || options.activeIndex < 0) return

  const itemWidths = nodes.map(node => node.width ?? 0)
  const nextScrollLeft = calcHorizontalScrollCenter({
    itemWidths,
    activeIndex: options.activeIndex,
    gapPx: rpx2px(options.gapRpx),
    viewportWidth: viewport.width
  })

  options.setScrollLeft(nextScrollLeft)
}

export function getViewportScrollOffset(): Promise<NodeInfo | null> {
  return new Promise(resolve => {
    uni.createSelectorQuery()
      .selectViewport()
      .scrollOffset(result => {
        if (Array.isArray(result)) {
          resolve(result[0])
        } else {
          resolve(result)
        }
      })
      .exec()
  })
}
