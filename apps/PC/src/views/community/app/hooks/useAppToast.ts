export type AppToastType = 'info' | 'warning' | 'success' | 'error'

export interface AppToastOptions {
  msg?: string
  message?: string
  duration?: number
}

interface AppToastState {
  visible: boolean
  type: AppToastType
  message: string
}

const TOAST_DURATION = 2000

const toastState = ref<AppToastState>({
  visible: false,
  type: 'info',
  message: ''
})

let hideTimer: ReturnType<typeof setTimeout> | null = null

function clearHideTimer() {
  if (!hideTimer) return
  clearTimeout(hideTimer)
  hideTimer = null
}

function resolveMessage(options: AppToastOptions | string) {
  if (typeof options === 'string') return options
  return options.msg ?? options.message ?? ''
}

function show(type: AppToastType, options: AppToastOptions | string) {
  const message = resolveMessage(options)
  if (!message) return

  clearHideTimer()
  toastState.value = {
    visible: true,
    type,
    message
  }

  const duration = typeof options === 'string'
    ? TOAST_DURATION
    : (options.duration ?? TOAST_DURATION)

  hideTimer = setTimeout(() => {
    toastState.value.visible = false
    hideTimer = null
  }, duration)
}

function createToastApi() {
  return {
    info: (options: AppToastOptions | string) => show('info', options),
    warning: (options: AppToastOptions | string) => show('warning', options),
    success: (options: AppToastOptions | string) => show('success', options),
    error: (options: AppToastOptions | string) => show('error', options)
  }
}

const toastApi = createToastApi()

export function useAppToastState() {
  return toastState
}

export function useInitAppToast() {
  onBeforeUnmount(() => {
    clearHideTimer()
    toastState.value.visible = false
  })
  return toastApi
}

export function useAppToastHook() {
  return toastApi
}
