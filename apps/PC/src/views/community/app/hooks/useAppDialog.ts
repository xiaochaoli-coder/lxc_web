import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { postCommunityNavigateLogin } from '../bridge/post'

export type AppDialogBuiltinAction = 'navigateLogin' | 'close'

export type AppDialogVariant = 'default' | 'success'

export interface AppDialogOptions {
  title?: string
  message?: string
  subMessage?: string
  confirmText?: string
  cancelText?: string
  confirmAction: AppDialogBuiltinAction | string
  cancelAction?: AppDialogBuiltinAction | string
  /** 点击遮罩是否关闭弹窗，默认 true */
  maskClosable?: boolean
  variant?: AppDialogVariant
}

interface AppDialogState {
  visible: boolean
  title: string
  message: string
  confirmText: string
  cancelText: string
  confirmAction: string
  cancelAction: string
  showCancel: boolean
  maskClosable: boolean
  variant: AppDialogVariant
  subMessage: string
}

const dialogState = ref<AppDialogState>({
  visible: false,
  title: '',
  message: '',
  confirmText: '',
  cancelText: '',
  confirmAction: 'close',
  cancelAction: 'close',
  showCancel: false,
  maskClosable: true,
  variant: 'default',
  subMessage: ''
})

const customActionHandlers = new Map<string, () => void | Promise<void>>()

function getLoginDialogDefaults(): Pick<AppDialogOptions, 'title' | 'message' | 'confirmText' | 'confirmAction' | 'cancelText' | 'maskClosable'> {
  return {
    title: $t('login.noLogin'),
    message: $t('login.pleaseLogin'),
    cancelText: $t('common.cancel'),
    confirmText: $t('login.goToLogin'),
    confirmAction: 'navigateLogin',
    maskClosable: false
  }
}

function getReportTipsDialogDefaults(): Pick<AppDialogOptions, 'title' | 'message' | 'subMessage' | 'confirmText' | 'confirmAction' | 'maskClosable' | 'variant'> {
  return {
    variant: 'success',
    title: '',
    message: $t('community.reportTips'),
    subMessage: $t('community.reportTipsSub1'),
    confirmText: $t('community.IKnow'),
    confirmAction: 'close',
    maskClosable: true
  }
}

const CONFIRM_UNFOLLOW_ACTION = 'confirmUnfollow'

function getUnfollowDialogDefaults(username: string): Pick<AppDialogOptions, 'title' | 'message' | 'confirmText' | 'cancelText' | 'confirmAction' | 'cancelAction' | 'maskClosable'> {
  return {
    title: $t('community.cancelFollow'),
    message: $t('community.unfollowTip', { username }),
    confirmText: $t('community.cancelFollow'),
    cancelText: $t('common.cancel'),
    confirmAction: CONFIRM_UNFOLLOW_ACTION,
    cancelAction: 'close',
    maskClosable: true
  }
}

async function handleNavigateLogin() {
  useUserStore().clearLoginInfo()
  const appStore = useAppStore()
  if (appStore.isRunInApp) {
    await postCommunityNavigateLogin()
  }
}

async function runDialogAction(action: string) {
  if (!action || action === 'close') return
  if (action === 'navigateLogin') {
    await handleNavigateLogin()
    return
  }
  const customHandler = customActionHandlers.get(action)
  if (customHandler) {
    await customHandler()
  }
}

function closeAppDialog() {
  dialogState.value.visible = false
}

function showAppDialog(options: AppDialogOptions) {
  const showCancel = Boolean(options.cancelText)
  dialogState.value = {
    visible: true,
    title: options.title ?? '',
    message: options.message ?? '',
    confirmText: options.confirmText ?? $t('common.confirm'),
    cancelText: options.cancelText ?? $t('common.cancel'),
    confirmAction: options.confirmAction,
    cancelAction: options.cancelAction ?? 'close',
    showCancel,
    maskClosable: options.maskClosable ?? true,
    variant: options.variant ?? 'default',
    subMessage: options.subMessage ?? ''
  }
}

function showAppLoginDialog(overrides?: Partial<Omit<AppDialogOptions, 'confirmAction'>>) {
  showAppDialog({
    ...getLoginDialogDefaults(),
    ...overrides
  })
}

function showAppReportTipsDialog(overrides?: Partial<Omit<AppDialogOptions, 'confirmAction'>>) {
  showAppDialog({
    ...getReportTipsDialogDefaults(),
    ...overrides
  })
}

function showAppUnfollowDialog(
  username: string,
  onConfirm: () => void | Promise<void>,
  overrides?: Partial<Omit<AppDialogOptions, 'confirmAction'>>
) {
  registerAppDialogAction(CONFIRM_UNFOLLOW_ACTION, onConfirm)
  showAppDialog({
    ...getUnfollowDialogDefaults(username),
    ...overrides
  })
}

async function confirmAppDialog() {
  const action = dialogState.value.confirmAction
  closeAppDialog()
  await runDialogAction(action)
}

async function cancelAppDialog() {
  const action = dialogState.value.cancelAction
  closeAppDialog()
  await runDialogAction(action)
}

function registerAppDialogAction(name: string, handler: () => void | Promise<void>) {
  customActionHandlers.set(name, handler)
}

function createDialogApi() {
  return {
    show: showAppDialog,
    showLogin: showAppLoginDialog,
    showReportTips: showAppReportTipsDialog,
    showUnfollow: showAppUnfollowDialog,
    close: closeAppDialog,
    confirm: confirmAppDialog,
    cancel: cancelAppDialog,
    registerAction: registerAppDialogAction
  }
}

const dialogApi = createDialogApi()

export function useAppDialogState() {
  return dialogState
}

export function useInitAppDialog() {
  onBeforeUnmount(() => {
    closeAppDialog()
  })
  return dialogApi
}

export function useAppDialogHook() {
  return dialogApi
}

export {
  closeAppDialog,
  registerAppDialogAction,
  showAppDialog,
  showAppLoginDialog,
  showAppReportTipsDialog,
  showAppUnfollowDialog
}
