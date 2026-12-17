import type { InjectionKey } from 'vue'

export interface HomeTabContext {
  switchTab: (tab: string, subTab?: string) => void
}

export const homeTabContextKey: InjectionKey<HomeTabContext> = Symbol('homeTabContext')
