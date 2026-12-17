import type { Component } from 'vue'
import { createApp } from 'vue'
import { router } from '@/plugins/router'

interface DialogOptions {
  onOpen?: () => void
  onClose?: () => void
}

export function createDialog<T extends Record<string, any>>(component: Component, props: T, options: DialogOptions = {}) {
  let dom: any = document.createElement('div')
  document.body.appendChild(dom)

  const app = createApp(component, {
    ...props,
    onOpen: () => {
      options.onOpen?.()
    },
    onClose: () => {
      options.onClose?.()
      app.unmount()
      document.body.removeChild(dom)
      dom = null
    }
  })

  let stopListener: () => void

  const cleanup = () => {
    app.unmount()
    dom && document.body.removeChild(dom)
    stopListener?.()
  }

  stopListener = router.afterEach(() => {
    cleanup()
  })

  app.mount(dom)
}
