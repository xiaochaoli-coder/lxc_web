import type { StorageKeyType, StorageValueType } from '@valulu/enums'

function isJsonObject(json: any) {
  if (typeof json !== 'string') return false
  if (json === 'null') return true
  return (json.startsWith('{') && json.endsWith('}')) || (json.startsWith('[') && json.endsWith(']'))
}

export const VLocalStorage = {
  // 设置永久缓存
  set<K extends StorageKeyType>(key: K, value: StorageValueType[K]) {
    if (value === void 0) return this.remove(key)
    window.localStorage.setItem(key, typeof value === 'object' ? JSON.stringify(value) : value)
  },
  // 获取永久缓存
  get<K extends StorageKeyType>(key: K): StorageValueType[K] | null {
    const json = window.localStorage.getItem(key)
    if (!isJsonObject(json)) return json
    try {
      return JSON.parse(json as string) as StorageValueType[K]
    } catch (err) {
      return json as StorageValueType[K] | null
    }
  },
  // 移除永久缓存
  remove(key: StorageKeyType) {
    window.localStorage.removeItem(key)
  },
  // 移除全部永久缓存
  clear() {
    window.localStorage.clear()
  }
}

export const VSessionStorage = {
  // 设置临时缓存
  set<K extends StorageKeyType>(key: K, value: StorageValueType[K]) {
    if (value === void 0) return this.remove(key)
    window.sessionStorage.setItem(key, typeof value === 'object' ? JSON.stringify(value) : value)
  },
  // 获取临时缓存
  get<K extends StorageKeyType>(key: K): StorageValueType[K] | null {
    const json = window.sessionStorage.getItem(key)
    if (!isJsonObject(json)) return json
    try {
      return JSON.parse(json as string) as StorageValueType[K]
    } catch (err) {
      return json as StorageValueType[K] | null
    }
  },
  // 移除临时缓存
  remove(key: string) {
    window.sessionStorage.removeItem(key)
  },
  // 移除全部临时缓存
  clear() {
    window.sessionStorage.clear()
  }
}
