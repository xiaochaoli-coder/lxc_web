import type { Dialog, DialogOptions, DialogResult } from '@wot-ui/ui/components/wd-dialog/types'
import type { Toast } from '@wot-ui/ui/components/wd-toast/types'

type DialogMethod = 'show' | 'alert' | 'confirm' | 'prompt'
type Notify = ReturnType<typeof useNotify>
type ToastMethod = Exclude<keyof Toast, 'close'>

interface PendingDialogCall {
  method: DialogMethod
  options: DialogOptions | string
  resolve: (result: DialogResult) => void
  reject: (reason: DialogResult) => void
}

interface PendingToastCall {
  method: ToastMethod
  options: Parameters<Toast['show']>[0]
}

interface PendingNotifyCall {
  options: Parameters<Notify['showNotify']>[0]
}

const MESSAGE_QUEUE_LIMIT = 20

let dialogInstance: Dialog | null = null
let toastInstance: Toast | null = null
let notifyInstance: Notify | null = null
let isProcessingDialogQueue = false
let hasScheduledMissingProviderWarning = false

const pendingDialogCalls: PendingDialogCall[] = []
const pendingToastCalls: PendingToastCall[] = []
const pendingNotifyCalls: PendingNotifyCall[] = []

function warnWhenProviderIsMissing() {
  if (!import.meta.env.DEV || hasScheduledMissingProviderWarning) return

  hasScheduledMissingProviderWarning = true
  setTimeout(() => {
    hasScheduledMissingProviderWarning = false
    if (!dialogInstance || !toastInstance || !notifyInstance) {
      console.warn('[wot-message] Message requested before useWotMessageProvider() registered the global provider.')
    }
  })
}

function enqueueMessage<T>(queue: T[], item: T, isDuplicate: (previous: T, next: T) => boolean) {
  const previous = queue[queue.length - 1]
  if (previous && isDuplicate(previous, item)) return

  if (queue.length >= MESSAGE_QUEUE_LIMIT) queue.shift()
  queue.push(item)
}

function getMessageContent(options: string | Record<string, unknown>, key: 'msg' | 'message') {
  return typeof options === 'string' ? options : String(options[key] ?? '')
}

function processDialogQueue() {
  if (!dialogInstance || isProcessingDialogQueue) return

  isProcessingDialogQueue = true
  const processNext = () => {
    const pendingCall = pendingDialogCalls.shift()
    if (!pendingCall) {
      isProcessingDialogQueue = false
      return
    }
    if (!dialogInstance) {
      pendingDialogCalls.unshift(pendingCall)
      isProcessingDialogQueue = false
      return
    }

    dialogInstance[pendingCall.method](pendingCall.options)
      .then(pendingCall.resolve, pendingCall.reject)
      .finally(processNext)
  }

  processNext()
}

function enqueueDialog(method: DialogMethod, options: DialogOptions | string) {
  warnWhenProviderIsMissing()
  return new Promise<DialogResult>((resolve, reject) => {
    pendingDialogCalls.push({ method, options, resolve, reject })
    processDialogQueue()
  })
}

function callToast(method: ToastMethod, options: Parameters<Toast['show']>[0]) {
  if (toastInstance) {
    toastInstance[method](options)
    return
  }

  warnWhenProviderIsMissing()
  enqueueMessage(
    pendingToastCalls,
    { method, options },
    (previous, next) => previous.method === next.method
      && getMessageContent(previous.options, 'msg') === getMessageContent(next.options, 'msg')
  )
}

function flushToastQueue() {
  const pendingCalls = pendingToastCalls.splice(0)
  pendingCalls.forEach(pendingCall => {
    toastInstance?.[pendingCall.method](pendingCall.options)
  })
}

function callNotify(options: Parameters<Notify['showNotify']>[0]) {
  if (notifyInstance) {
    notifyInstance.showNotify(options)
    return
  }

  warnWhenProviderIsMissing()
  enqueueMessage(
    pendingNotifyCalls,
    { options },
    (previous, next) => getMessageContent(previous.options, 'message') === getMessageContent(next.options, 'message')
  )
}

function flushNotifyQueue() {
  const pendingCalls = pendingNotifyCalls.splice(0)
  pendingCalls.forEach(pendingCall => {
    notifyInstance?.showNotify(pendingCall.options)
  })
}

const wotDialog: Dialog = {
  show: options => enqueueDialog('show', options),
  alert: options => enqueueDialog('alert', options),
  confirm: options => enqueueDialog('confirm', options),
  prompt: options => enqueueDialog('prompt', options),
  close: () => dialogInstance?.close()
}

const wotToast: Toast = {
  show: options => callToast('show', options),
  success: options => callToast('success', options),
  error: options => callToast('error', options),
  info: options => callToast('info', options),
  warning: options => callToast('warning', options),
  loading: options => callToast('loading', options),
  close: () => toastInstance?.close()
}

const wotNotify: Notify = {
  showNotify: options => callNotify(options),
  closeNotify: () => notifyInstance?.closeNotify()
}

/** Register the Root-owned Wot message instances for application-wide feedback. */
export function useWotMessageProvider() {
  const dialog = useDialog()
  const toast = useToast()
  const notify = useNotify()

  dialogInstance = dialog
  toastInstance = toast
  notifyInstance = notify
  processDialogQueue()
  flushToastQueue()
  flushNotifyQueue()

  onBeforeUnmount(() => {
    if (dialogInstance === dialog) dialogInstance = null
    if (toastInstance === toast) toastInstance = null
    if (notifyInstance === notify) notifyInstance = null
  })
}

export function useWotDialog() {
  return wotDialog
}

export function useWotToast() {
  return wotToast
}

export function useWotNotify() {
  return wotNotify
}
