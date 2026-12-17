import type { InjectionKey, Ref } from 'vue'

export interface HomeExtraPageContext {
  isExtraPageAtTop: Ref<boolean>
  checkExtraPageReachTop: () => void
}

export const homeExtraPageContextKey: InjectionKey<HomeExtraPageContext> = Symbol('homeExtraPageContext')
