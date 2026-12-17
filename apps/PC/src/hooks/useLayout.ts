const injectionKey = Symbol('layout') as InjectionKey<ShallowRef<number>>

export function useLayout() {
  return {
    injectionKey
  }
}
