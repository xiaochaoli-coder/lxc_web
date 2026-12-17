import type { Reactive } from 'vue'

const highlightBoxKey = Symbol('highlight-box') as InjectionKey<Reactive<Set<HTMLDivElement>>>

export function useHighlightBoxSetup() {
  return {
    highlightBoxKey
  }
}
