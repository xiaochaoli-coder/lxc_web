import type { StorageKeyType, StorageValueType } from '@valulu/enums'

export type TokenTabsOrderCache = StorageValueType[StorageKeyType.TOKEN_TABS_ORDER]

export const DEFAULT_TOKEN_TABS_ORDER: TokenTabsOrderCache = {
  primary: [],
  secondary: {}
}

/**
 * 先按缓存顺序排列已存在项，缓存中没有的新项按原相对顺序追加到末尾。
 * 动态菜单（资金/链上）变化后应先算出当前可见列表，再调用本方法恢复顺序。
 */
export function sortByCachedOrder<T>(
  items: T[],
  cachedOrder: string[] | undefined,
  getId: (item: T) => string
): T[] {
  if (!items.length || !cachedOrder?.length)
    return items

  const itemMap = new Map(items.map(item => [getId(item), item]))
  const ordered: T[] = []
  const used = new Set<string>()

  for (const id of cachedOrder) {
    const item = itemMap.get(id)
    if (!item)
      continue
    ordered.push(item)
    used.add(id)
  }

  for (const item of items) {
    const id = getId(item)
    if (used.has(id))
      continue
    ordered.push(item)
  }

  return ordered
}

export function moveItemInArray<T>(items: T[], from: number, to: number): T[] {
  if (
    from === to
    || from < 0
    || to < 0
    || from >= items.length
    || to >= items.length
  ) {
    return items
  }

  const next = items.slice()
  const [moved] = next.splice(from, 1)
  next.splice(to, 0, moved)
  return next
}
