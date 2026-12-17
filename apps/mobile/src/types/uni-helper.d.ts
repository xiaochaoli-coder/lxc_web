import type { DefineComponent } from 'vue'

declare module 'vue' {
  export interface GlobalComponents {
    KuRootView: DefineComponent
    UniLayout: DefineComponent<{ name: 'default' }>
  }
}

export {}
