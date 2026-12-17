import type { App } from 'vue'
import { createApp } from 'vue'
import InputInviteCode from './index.vue'

let instance: App | null = null

function $inviteCode(options?: any) {
  if (instance) return

  const dom = document.createElement('div')
  document.body.appendChild(dom)

  instance = createApp(InputInviteCode, {
    ...options,
    onClose: () => {
      options?.close?.()
      instance?.unmount()
      instance = null
      document.body.removeChild(dom)
    }
  })

  instance.mount(dom)
}

export default $inviteCode
