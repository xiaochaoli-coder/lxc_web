import type { NotificationInfoOptions } from 'tdesign-vue-next/es/notification/type'
import type { AppContext } from 'vue'
import { NotifyPlugin } from 'tdesign-vue-next'
import './index.less'

const attach = '#warning-notification-wrapper'

const messageWrapper = document.createElement('div')
messageWrapper.setAttribute('id', attach.slice(1))
document.body.appendChild(messageWrapper)

const WarnMessageOptions: NotificationInfoOptions = {
  attach,
  icon: false,
  placement: 'bottom-right',
  closeBtn: true
}

export function WarnMessage(options: NotificationInfoOptions, context?: AppContext) {
  NotifyPlugin.info(
    {
      ...options,
      ...WarnMessageOptions
    },
    context
  )
}
