import type { ShallowRef } from 'vue'
/**
 * @file ponyfill.ts
 * @description 经测试， @dcloudio/uni-app 无法编译 vue 3.5+ API，故使用此文件进行 ponyfill。
 * @tutorial 在新增 API 时，需要在 Vite 配置文件中的 AutoImport 添加相关的 API。
 */
import { getCurrentInstance, readonly, shallowRef } from 'vue'

export function useTemplateRef<T = unknown, Keys extends string = string>(key: Keys): Readonly<ShallowRef<T | null>> {
  const instance = getCurrentInstance()
  const templateRef = shallowRef(null)
  if (instance) {
    const newRefs = Object.create(instance.refs)
    // instance.refs 不可扩展
    Object.defineProperty(newRefs, key, {
      enumerable: true,
      get: () => templateRef.value,
      set: value => (templateRef.value = value)
    })
    instance.refs = newRefs
  } else {
    console.error(`useTemplateRef() is called when there is no active component instance to be associated with.`)
  }
  return readonly(templateRef)
}

export function useId() {
  const instance = getCurrentInstance()
  if (instance) {
    return `v-${instance.uid}`
  }
  console.error(`useId() is called when there is no active component instance to be associated with.`)
  return ''
}
