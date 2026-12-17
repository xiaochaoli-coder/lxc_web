import type { StorageKeyType, StorageValueType } from '@valulu/enums'

function isJsonObject(json: any) {
  if (typeof json !== 'string') return false
  if (json === 'null') return true
  return (json.startsWith('{') && json.endsWith('}')) || (json.startsWith('[') && json.endsWith(']'))
}

export const VUniStorage = {
  set<K extends StorageKeyType>(key: K, value: StorageValueType[K]) {
    if (value === void 0) return this.remove(key)
    uni.setStorageSync(key, typeof value === 'object' ? JSON.stringify(value) : value)
  },
  get<K extends StorageKeyType>(key: K): StorageValueType[K] | null {
    const json = uni.getStorageSync(key)
    if (!isJsonObject(json)) return json
    try {
      return JSON.parse(json as string) as StorageValueType[K]
    } catch (err) {
      return json as StorageValueType[K] | null
    }
  },
  remove(key: StorageKeyType) {
    uni.removeStorageSync(key)
  },
  clear() {
    uni.clearStorageSync()
  }
}
